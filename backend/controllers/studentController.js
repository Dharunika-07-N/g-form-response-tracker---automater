const db = require('../config/database');

async function addStudent(req, res) {
    const { registerNo, fullName, email, department, semester, section, phone } = req.body;
    const facultyId = req.user.facultyId;

    try {
        const result = await db.query(`
      INSERT INTO student_registry (register_no, full_name, email, department, semester, section, phone, added_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [registerNo, fullName, email, department, semester, section, phone, facultyId]);

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to add student' });
    }
}

async function bulkUpload(req, res) {
    // Logic for bulk upload from CSV/Excel
    // This would usually involve a parser like csv-parser or xlsx
    // For now, let's assume the frontend sends an array of student objects
    const { students } = req.body;
    const facultyId = req.user.facultyId;

    try {
        for (const student of students) {
            await db.query(`
        INSERT INTO student_registry (register_no, full_name, email, department, semester, section, phone, added_by)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (register_no) DO UPDATE SET
          full_name = EXCLUDED.full_name,
          email = EXCLUDED.email,
          department = EXCLUDED.department,
          semester = EXCLUDED.semester,
          section = EXCLUDED.section,
          phone = EXCLUDED.phone
      `, [student.registerNo, student.fullName, student.email, student.department, student.semester, student.section, student.phone, facultyId]);
        }
        res.json({ success: true, message: 'Bulk upload completed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Bulk upload failed' });
    }
}

async function getAllStudents(req, res) {
    const { department, semester, section } = req.query;
    let query = 'SELECT * FROM student_registry WHERE added_by = $1';
    let params = [req.user.facultyId];

    if (department) {
        query += ` AND department = $${params.length + 1}`;
        params.push(department);
    }
    if (semester) {
        query += ` AND semester = $${params.length + 1}`;
        params.push(semester);
    }
    if (section) {
        query += ` AND section = $${params.length + 1}`;
        params.push(section);
    }

    try {
        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch students' });
    }
}

module.exports = { addStudent, bulkUpload, getAllStudents };
