const db = require('../config/database');
const { generateUniqueFormLink, buildFormURL } = require('../utils/linkGenerator');
const { createSheetForForm } = require('../services/sheetsService');

async function createForm(req, res) {
    const { title, description, deadline, questions, studentIds, department, semester, section } = req.body;
    const facultyId = req.user.facultyId;

    try {
        // 1. Generate unique link
        const uniqueLinkId = generateUniqueFormLink();

        // 2. Create form in database
        const formResult = await db.query(`
      INSERT INTO forms (unique_link_id, title, description, deadline, created_by, department, semester, section)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [uniqueLinkId, title, description, deadline, facultyId, department, semester, section]);

        const form = formResult.rows[0];

        // 3. Add questions
        for (let i = 0; i < questions.length; i++) {
            const q = questions[i];
            await db.query(`
        INSERT INTO form_questions 
        (form_id, question_text, question_type, options, is_required, order_index)
        VALUES ($1, $2, $3, $4, $5, $6)
      `, [form.form_id, q.text, q.type, JSON.stringify(q.options), q.required, i]);
        }

        // 4. Create Google Sheet
        const sheetData = await createSheetForForm(form.form_id, title, questions);

        await db.query(`
      UPDATE forms 
      SET sheet_id = $1, sheet_url = $2
      WHERE form_id = $3
    `, [sheetData.sheetId, sheetData.sheetUrl, form.form_id]);

        // 5. Assign to students (if provided)
        if (studentIds && studentIds.length > 0) {
            for (const studentId of studentIds) {
                await db.query(`
          INSERT INTO expected_submissions (form_id, student_id, register_no)
          SELECT $1, $2, register_no FROM student_registry WHERE student_id = $2
          ON CONFLICT (form_id, student_id) DO NOTHING
        `, [form.form_id, studentId]);
            }
        }

        // 6. Return form with shareable link
        const formURL = buildFormURL(uniqueLinkId);

        res.json({
            success: true,
            form: {
                ...form,
                formURL,
                sheetURL: sheetData.sheetUrl
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create form' });
    }
}

async function getMyForms(req, res) {
    try {
        const result = await db.query('SELECT * FROM forms WHERE created_by = $1 ORDER BY created_at DESC', [req.user.facultyId]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch forms' });
    }
}

async function getFormDetails(req, res) {
    const { id } = req.params;
    try {
        const formResult = await db.query('SELECT * FROM forms WHERE form_id = $1', [id]);
        if (formResult.rows.length === 0) return res.status(404).json({ error: 'Form not found' });

        const questionsResult = await db.query('SELECT * FROM form_questions WHERE form_id = $1 ORDER BY order_index', [id]);

        res.json({
            ...formResult.rows[0],
            questions: questionsResult.rows
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch form details' });
    }
}

module.exports = { createForm, getMyForms, getFormDetails };
