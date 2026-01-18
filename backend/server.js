const express = require('express');
const cors = require('cors');
require('dotenv').config();
require('./services/schedulerService'); // Initialize scheduler

const authRoutes = require('./routes/authRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const publicRoutes = require('./routes/publicRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/public', publicRoutes);

app.get('/', (req, res) => {
    res.send('FacultyTrack API is running...');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
