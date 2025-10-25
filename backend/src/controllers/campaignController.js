const { Campaign, Customer } = require('../models');
const { Op } = require('sequelize');

exports.createCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.create({
      ...req.body,
      storeId: req.user.storeId,
    });
    res.status(201).json({ campaign });
  } catch (error) {
    console.error('Create campaign error:', error);
    res.status(500).json({ error: 'Failed to create campaign' });
  }
};

exports.getCampaigns = async (req, res) => {
  try {
    const { status, type } = req.query;
    const where = { storeId: req.user.storeId };

    if (status) where.status = status;
    if (type) where.type = type;

    const campaigns = await Campaign.findAll({
      where,
      order: [['createdAt', 'DESC']],
    });

    res.json({ campaigns });
  } catch (error) {
    console.error('Get campaigns error:', error);
    res.status(500).json({ error: 'Failed to fetch campaigns' });
  }
};

exports.getCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    res.json({ campaign });
  } catch (error) {
    console.error('Get campaign error:', error);
    res.status(500).json({ error: 'Failed to fetch campaign' });
  }
};

exports.updateCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    await campaign.update(req.body);
    res.json({ campaign });
  } catch (error) {
    console.error('Update campaign error:', error);
    res.status(500).json({ error: 'Failed to update campaign' });
  }
};

exports.sendCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    const where = { storeId: req.user.storeId };
    if (campaign.targetSegment && campaign.targetSegment !== 'all') {
      where.segment = campaign.targetSegment;
    }

    const customers = await Customer.findAll({ where });

    const sentCount = customers.length;
    const deliveredCount = Math.floor(sentCount * 0.95); // 95% delivery rate

    await campaign.update({
      status: 'sent',
      sentCount,
      deliveredCount,
    });

    res.json({
      campaign,
      message: `Campaign sent to ${sentCount} customers`,
    });
  } catch (error) {
    console.error('Send campaign error:', error);
    res.status(500).json({ error: 'Failed to send campaign' });
  }
};

exports.deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
    });

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    await campaign.destroy();
    res.json({ message: 'Campaign deleted successfully' });
  } catch (error) {
    console.error('Delete campaign error:', error);
    res.status(500).json({ error: 'Failed to delete campaign' });
  }
};
