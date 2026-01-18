const express = require('express');
const router = express.Router();
const publicFormController = require('../controllers/publicFormController');

router.get('/forms/:uniqueLinkId', publicFormController.getPublicForm);
router.post('/forms/:uniqueLinkId/submit', publicFormController.submitFormResponse);
router.get('/forms/:uniqueLinkId/check', publicFormController.checkSubmissionStatus);

module.exports = router;
