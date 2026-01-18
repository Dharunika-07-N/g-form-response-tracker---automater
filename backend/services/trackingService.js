const db = require('../config/database');

async function getSubmissionTracking(formId) {
    // Get expected students
    const expectedResult = await db.query(`
    SELECT 
      es.register_no,
      sr.full_name,
      sr.email,
      es.email_sent,
      es.reminder_sent_count,
      es.last_reminder_at
    FROM expected_submissions es
    JOIN student_registry sr ON es.student_id = sr.student_id
    WHERE es.form_id = $1
  `, [formId]);

    // Get actual submissions
    const submittedResult = await db.query(`
    SELECT register_no, submitted_at
    FROM form_responses
    WHERE form_id = $1
  `, [formId]);

    const submittedMap = {};
    submittedResult.rows.forEach(row => {
        submittedMap[row.register_no] = row.submitted_at;
    });

    // Merge data
    const trackingData = expectedResult.rows.map(student => ({
        registerNo: student.register_no,
        name: student.full_name,
        email: student.email,
        status: submittedMap[student.register_no] ? 'submitted' : 'pending',
        submittedAt: submittedMap[student.register_no] || null,
        remindersSent: student.reminder_sent_count,
        lastReminderAt: student.last_reminder_at
    }));

    const stats = {
        totalExpected: expectedResult.rows.length,
        totalSubmitted: Object.keys(submittedMap).length,
        totalPending: expectedResult.rows.length - Object.keys(submittedMap).length,
        submissionRate: expectedResult.rows.length > 0
            ? ((Object.keys(submittedMap).length / expectedResult.rows.length) * 100).toFixed(2)
            : 0
    };

    return { students: trackingData, stats };
}

module.exports = { getSubmissionTracking };
