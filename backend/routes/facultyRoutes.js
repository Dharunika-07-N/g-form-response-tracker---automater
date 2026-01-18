const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const formController = require('../controllers/formController');
const studentController = require('../controllers/studentController');
const trackingService = require('../services/trackingService');

// Applied to all faculty routes
router.use(authMiddleware);

// Forms
router.post('/forms', formController.createForm);
router.get('/forms', formController.getMyForms);
router.get('/forms/:id', formController.getFormDetails);

// Students
router.post('/students', studentController.addStudent);
router.post('/students/bulk-upload', studentController.bulkUpload);
router.get('/students', studentController.getAllStudents);

// Tracking
router.get('/forms/:id/tracking', async (req, res) => {
    try {
        const data = await trackingService.getSubmissionTracking(req.params.id);
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Tracking failed' });
    }
});

module.exports = router;
