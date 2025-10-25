const { Table, Order } = require('../models');

exports.createTable = async (req, res) => {
  try {
    const table = await Table.create({
      ...req.body,
      storeId: req.user.storeId,
    });
    res.status(201).json({ table });
  } catch (error) {
    console.error('Create table error:', error);
    res.status(500).json({ error: 'Failed to create table' });
  }
};

exports.getTables = async (req, res) => {
  try {
    const { status } = req.query;
    const where = { storeId: req.user.storeId, isActive: true };

    if (status) where.status = status;

    const tables = await Table.findAll({
      where,
      order: [['number', 'ASC']],
    });

    res.json({ tables });
  } catch (error) {
    console.error('Get tables error:', error);
    res.status(500).json({ error: 'Failed to fetch tables' });
  }
};

exports.getTable = async (req, res) => {
  try {
    const table = await Table.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
      include: [
        {
          model: Order,
          where: { status: { [Op.in]: ['pending', 'preparing', 'ready'] } },
          required: false,
        },
      ],
    });

    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }

    res.json({ table });
  } catch (error) {
    console.error('Get table error:', error);
    res.status(500).json({ error: 'Failed to fetch table' });
  }
};

exports.updateTable = async (req, res) => {
  try {
    const table = await Table.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
    });

    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }

    await table.update(req.body);
    res.json({ table });
  } catch (error) {
    console.error('Update table error:', error);
    res.status(500).json({ error: 'Failed to update table' });
  }
};

exports.deleteTable = async (req, res) => {
  try {
    const table = await Table.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
    });

    if (!table) {
      return res.status(404).json({ error: 'Table not found' });
    }

    await table.update({ isActive: false });
    res.json({ message: 'Table deleted successfully' });
  } catch (error) {
    console.error('Delete table error:', error);
    res.status(500).json({ error: 'Failed to delete table' });
  }
};
