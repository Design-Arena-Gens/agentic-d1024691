const { Purchase, Supplier, Product } = require('../models');

exports.createPurchase = async (req, res) => {
  try {
    const { supplierId, items, invoiceNumber, notes } = req.body;

    let subtotal = 0;
    const purchaseItems = [];

    for (const item of items) {
      const product = await Product.findByPk(item.productId);
      if (!product) {
        return res.status(404).json({ error: `Product ${item.productId} not found` });
      }

      const itemTotal = item.cost * item.quantity;
      subtotal += itemTotal;

      purchaseItems.push({
        productId: item.productId,
        name: product.name,
        cost: item.cost,
        quantity: item.quantity,
        total: itemTotal,
      });

      await product.update({
        stock: product.stock + item.quantity,
        cost: item.cost,
      });
    }

    const taxRate = 0.18; // 18% GST
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    const purchase = await Purchase.create({
      storeId: req.user.storeId,
      supplierId,
      invoiceNumber,
      items: purchaseItems,
      subtotal,
      tax,
      total,
      notes,
    });

    res.status(201).json({ purchase });
  } catch (error) {
    console.error('Create purchase error:', error);
    res.status(500).json({ error: 'Failed to create purchase' });
  }
};

exports.getPurchases = async (req, res) => {
  try {
    const { supplierId, paymentStatus } = req.query;
    const where = { storeId: req.user.storeId };

    if (supplierId) where.supplierId = supplierId;
    if (paymentStatus) where.paymentStatus = paymentStatus;

    const purchases = await Purchase.findAll({
      where,
      include: [{ model: Supplier, attributes: ['name', 'phone'] }],
      order: [['createdAt', 'DESC']],
    });

    res.json({ purchases });
  } catch (error) {
    console.error('Get purchases error:', error);
    res.status(500).json({ error: 'Failed to fetch purchases' });
  }
};

exports.getPurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
      include: [{ model: Supplier }],
    });

    if (!purchase) {
      return res.status(404).json({ error: 'Purchase not found' });
    }

    res.json({ purchase });
  } catch (error) {
    console.error('Get purchase error:', error);
    res.status(500).json({ error: 'Failed to fetch purchase' });
  }
};

exports.updatePurchasePayment = async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    const purchase = await Purchase.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
    });

    if (!purchase) {
      return res.status(404).json({ error: 'Purchase not found' });
    }

    await purchase.update({ paymentStatus });
    res.json({ purchase });
  } catch (error) {
    console.error('Update purchase payment error:', error);
    res.status(500).json({ error: 'Failed to update purchase payment' });
  }
};
