const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

async function register(req, res) {
    const { email, password, fullName, department, employeeId, phone } = req.body;

    try {
        const existing = await db.query('SELECT faculty_id FROM faculty_users WHERE email = $1', [email]);
        if (existing.rows.length > 0) {
            return res.status(400).json({ error: 'User already exists' });
        }

        const hash = await bcrypt.hash(password, 10);
        const result = await db.query(`
      INSERT INTO faculty_users (email, password_hash, full_name, department, employee_id, phone)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING faculty_id, email, full_name
    `, [email, hash, fullName, department, employeeId, phone]);

        const user = result.rows[0];
        const token = jwt.sign({ facultyId: user.faculty_id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({ success: true, user, token });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Registration failed' });
    }
}

async function login(req, res) {
    const { email, password } = req.body;

    try {
        const result = await db.query('SELECT * FROM faculty_users WHERE email = $1', [email]);
        if (result.rows.length === 0) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        const user = result.rows[0];
        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Update last login
        await db.query('UPDATE faculty_users SET last_login = NOW() WHERE faculty_id = $1', [user.faculty_id]);

        const token = jwt.sign({ facultyId: user.faculty_id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true,
            user: {
                facultyId: user.faculty_id,
                email: user.email,
                fullName: user.full_name
            },
            token
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Login failed' });
    }
}

async function getMe(req, res) {
    try {
        const result = await db.query('SELECT faculty_id, email, full_name, department, employee_id FROM faculty_users WHERE faculty_id = $1', [req.user.facultyId]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to get user info' });
    }
}

module.exports = { register, login, getMe };
