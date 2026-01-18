const db = require('../config/database');
const { syncResponseToSheet } = require('../services/sheetsService');

async function getPublicForm(req, res) {
    const { uniqueLinkId } = req.params;
    try {
        const formResult = await db.query(`
      SELECT form_id, title, description, deadline, is_active, allow_late_submission 
      FROM forms WHERE unique_link_id = $1
    `, [uniqueLinkId]);

        if (formResult.rows.length === 0) {
            return res.status(404).json({ error: 'Form not found' });
        }

        const form = formResult.rows[0];
        if (!form.is_active) {
            return res.status(403).json({ error: 'Form is no longer active' });
        }

        const questionsResult = await db.query(`
      SELECT question_id, question_text, question_type, options, is_required, order_index 
      FROM form_questions WHERE form_id = $1 ORDER BY order_index
    `, [form.form_id]);

        res.json({
            ...form,
            questions: questionsResult.rows
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch public form' });
    }
}

async function submitFormResponse(req, res) {
    const { uniqueLinkId } = req.params;
    const { registerNo, studentName, studentEmail, answers } = req.body;

    try {
        // 1. Get form details
        const formResult = await db.query(`
      SELECT * FROM forms 
      WHERE unique_link_id = $1 AND is_active = true
    `, [uniqueLinkId]);

        if (formResult.rows.length === 0) {
            return res.status(404).json({ error: 'Form not found or closed' });
        }

        const form = formResult.rows[0];

        // 2. Check deadline (optional enforcement)
        if (!form.allow_late_submission && new Date() > new Date(form.deadline)) {
            return res.status(400).json({ error: 'Deadline has passed' });
        }

        // 3. Check duplicate submission
        const existingResponse = await db.query(`
      SELECT response_id FROM form_responses
      WHERE form_id = $1 AND register_no = $2
    `, [form.form_id, registerNo]);

        if (existingResponse.rows.length > 0) {
            return res.status(400).json({ error: 'You have already submitted' });
        }

        // 4. Save response to database
        const responseResult = await db.query(`
      INSERT INTO form_responses 
      (form_id, register_no, student_name, student_email, answers, submitted_from_ip)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [form.form_id, registerNo, studentName, studentEmail,
        JSON.stringify(answers), req.ip]);

        const response = responseResult.rows[0];

        // 5. Sync to Google Sheets
        // assuming answers is {q_id: answer} - we need to order them by question order
        const questionsResult = await db.query('SELECT question_id FROM form_questions WHERE form_id = $1 ORDER BY order_index', [form.form_id]);
        const orderedAnswers = questionsResult.rows.map(q => {
            const answer = answers[q.question_id];
            if (Array.isArray(answer)) return answer.join(', ');
            return answer || '';
        });

        await syncResponseToSheet(form.sheet_id, {
            timestamp: response.submitted_at,
            registerNo,
            studentName,
            studentEmail,
            answers: orderedAnswers
        });

        // 6. Mark as synced
        await db.query(`
      UPDATE form_responses 
      SET synced_to_sheets = true
      WHERE response_id = $1
    `, [response.response_id]);

        res.json({
            success: true,
            message: 'Response submitted successfully'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Submission failed' });
    }
}

async function checkSubmissionStatus(req, res) {
    const { uniqueLinkId } = req.params;
    const { registerNo } = req.query;

    try {
        const formResult = await db.query('SELECT form_id FROM forms WHERE unique_link_id = $1', [uniqueLinkId]);
        if (formResult.rows.length === 0) return res.status(404).json({ error: 'Form not found' });

        const responseResult = await db.query('SELECT response_id FROM form_responses WHERE form_id = $1 AND register_no = $2', [formResult.rows[0].form_id, registerNo]);

        res.json({ submitted: responseResult.rows.length > 0 });
    } catch (error) {
        res.status(500).json({ error: 'Failed to check status' });
    }
}

module.exports = { getPublicForm, submitFormResponse, checkSubmissionStatus };
