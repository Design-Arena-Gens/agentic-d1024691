const { Order, Product, Customer, Table, User } = require('../models');
const { Op } = require('sequelize');

const generateOrderNumber = () => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `ORD${timestamp}${random}`;
};

exports.createOrder = async (req, res) => {
  try {
    const { items, customerId, tableId, type, paymentMethod, discount, notes } = req.body;

    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findByPk(item.productId);
      if (!product) {
        return res.status(404).json({ error: `Product ${item.productId} not found` });
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        productId: item.productId,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        variants: item.variants || [],
        addons: item.addons || [],
        total: itemTotal,
      });

      if (product.stock > 0) {
        await product.update({ stock: product.stock - item.quantity });
      }
    }

    const discountAmount = discount || 0;
    const taxRate = 0.18; // 18% GST
    const tax = (subtotal - discountAmount) * taxRate;
    const total = subtotal - discountAmount + tax;

    const order = await Order.create({
      storeId: req.user.storeId,
      orderNumber: generateOrderNumber(),
      type: type || 'retail',
      customerId,
      tableId,
      items: orderItems,
      subtotal,
      discount: discountAmount,
      tax,
      total,
      paymentMethod: paymentMethod || 'cash',
      status: 'pending',
      notes,
      waiterId: req.user.id,
      createdBy: req.user.id,
    });

    if (customerId) {
      const customer = await Customer.findByPk(customerId);
      if (customer) {
        await customer.update({
          totalOrders: customer.totalOrders + 1,
          totalSpent: parseFloat(customer.totalSpent) + parseFloat(total),
          lastVisit: new Date(),
        });
      }
    }

    if (tableId) {
      await Table.update({ status: 'occupied' }, { where: { id: tableId } });
    }

    res.status(201).json({ order });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const { status, type, startDate, endDate } = req.query;
    const where = { storeId: req.user.storeId };

    if (status) where.status = status;
    if (type) where.type = type;
    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    }

    const orders = await Order.findAll({
      where,
      include: [
        { model: Customer, attributes: ['id', 'name', 'phone'] },
        { model: Table, attributes: ['id', 'number'] },
        { model: User, as: 'Waiter', attributes: ['id', 'name'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
      include: [
        { model: Customer, attributes: ['id', 'name', 'phone', 'email'] },
        { model: Table, attributes: ['id', 'number'] },
        { model: User, as: 'Waiter', attributes: ['id', 'name'] },
      ],
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ order });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await order.update({ status });

    if (status === 'completed' && order.tableId) {
      await Table.update({ status: 'available' }, { where: { id: order.tableId } });
    }

    res.json({ order });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    for (const item of order.items) {
      const product = await Product.findByPk(item.productId);
      if (product) {
        await product.update({ stock: product.stock + item.quantity });
      }
    }

    await order.update({ status: 'cancelled' });

    if (order.tableId) {
      await Table.update({ status: 'available' }, { where: { id: order.tableId } });
    }

    res.json({ order });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ error: 'Failed to cancel order' });
  }
};
