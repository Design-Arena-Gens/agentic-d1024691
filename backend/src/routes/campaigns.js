const express = require('express');
const router = express.Router();
const campaignController = require('../controllers/campaignController');
const { auth } = require('../middleware/auth');

router.post('/', auth, campaignController.createCampaign);
router.get('/', auth, campaignController.getCampaigns);
router.get('/:id', auth, campaignController.getCampaign);
router.put('/:id', auth, campaignController.updateCampaign);
router.post('/:id/send', auth, campaignController.sendCampaign);
router.delete('/:id', auth, campaignController.deleteCampaign);

module.exports = router;
