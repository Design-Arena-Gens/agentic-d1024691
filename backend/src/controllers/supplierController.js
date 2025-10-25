const { Supplier, Purchase } = require('../models');

exports.createSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.create({
      ...req.body,
      storeId: req.user.storeId,
    });
    res.status(201).json({ supplier });
  } catch (error) {
    console.error('Create supplier error:', error);
    res.status(500).json({ error: 'Failed to create supplier' });
  }
};

exports.getSuppliers = async (req, res) => {
  try {
    const { isActive } = req.query;
    const where = { storeId: req.user.storeId };

    if (isActive !== undefined) where.isActive = isActive === 'true';

    const suppliers = await Supplier.findAll({
      where,
      order: [['name', 'ASC']],
    });

    res.json({ suppliers });
  } catch (error) {
    console.error('Get suppliers error:', error);
    res.status(500).json({ error: 'Failed to fetch suppliers' });
  }
};

exports.getSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
      include: [
        {
          model: Purchase,
          limit: 10,
          order: [['createdAt', 'DESC']],
        },
      ],
    });

    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    res.json({ supplier });
  } catch (error) {
    console.error('Get supplier error:', error);
    res.status(500).json({ error: 'Failed to fetch supplier' });
  }
};

exports.updateSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
    });

    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    await supplier.update(req.body);
    res.json({ supplier });
  } catch (error) {
    console.error('Update supplier error:', error);
    res.status(500).json({ error: 'Failed to update supplier' });
  }
};

exports.deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
    });

    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    await supplier.update({ isActive: false });
    res.json({ message: 'Supplier deleted successfully' });
  } catch (error) {
    console.error('Delete supplier error:', error);
    res.status(500).json({ error: 'Failed to delete supplier' });
  }
};
