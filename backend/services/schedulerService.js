const cron = require('node-cron');
const db = require('../config/database');
const { sendBulkReminders } = require('./emailService');
const { buildFormURL } = require('../utils/linkGenerator');

// Run every 6 hours
cron.schedule('0 */6 * * *', async () => {
    const now = new Date();
    const reminderWindow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    try {
        // Find forms with deadlines in next 24 hours
        const formsResult = await db.query(`
      SELECT f.*, fa.full_name as faculty_name
      FROM forms f
      JOIN faculty_users fa ON f.created_by = fa.faculty_id
      WHERE f.deadline BETWEEN $1 AND $2
      AND f.is_active = true
    `, [now, reminderWindow]);

        for (const form of formsResult.rows) {
            // Get pending students
            const pendingResult = await db.query(`
        SELECT 
          es.register_no,
          sr.email,
          sr.full_name,
          es.reminder_sent_count
        FROM expected_submissions es
        JOIN student_registry sr ON es.student_id = sr.student_id
        LEFT JOIN form_responses fr ON es.form_id = fr.form_id 
          AND es.register_no = fr.register_no
        WHERE es.form_id = $1 
        AND fr.response_id IS NULL
        AND es.reminder_sent_count < 3
      `, [form.form_id]);

            if (pendingResult.rows.length > 0) {
                const formURL = buildFormURL(form.unique_link_id);

                await sendBulkReminders(
                    pendingResult.rows,
                    form.title,
                    formURL,
                    form.deadline
                );

                // Update reminder count
                for (const student of pendingResult.rows) {
                    await db.query(`
            UPDATE expected_submissions
            SET reminder_sent_count = reminder_sent_count + 1,
                last_reminder_at = NOW()
            WHERE form_id = $1 AND register_no = $2
          `, [form.form_id, student.register_no]);
                }
            }
        }
    } catch (error) {
        console.error('Error in scheduler service:', error);
    }
});

console.log('Scheduler service initialized.');
