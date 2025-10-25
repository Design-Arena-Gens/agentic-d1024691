const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const { auth } = require('../middleware/auth');

router.post('/', auth, feedbackController.createFeedback);
router.get('/', auth, feedbackController.getFeedback);

module.exports = router;
