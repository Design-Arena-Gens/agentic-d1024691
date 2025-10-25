const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { auth } = require('../middleware/auth');

router.get('/insights', auth, aiController.getInsights);
router.post('/insights/generate', auth, aiController.generateInsights);
router.post('/ask', auth, aiController.askAI);
router.put('/insights/:id/read', auth, aiController.markInsightRead);

module.exports = router;
