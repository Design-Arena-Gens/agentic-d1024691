const { Order, Product, Customer, Expense, User } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');

exports.getDashboardStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const dateFilter = startDate && endDate ? {
      createdAt: { [Op.between]: [new Date(startDate), new Date(endDate)] }
    } : {};

    const orders = await Order.findAll({
      where: { storeId: req.user.storeId, status: 'completed', ...dateFilter },
    });

    const totalSales = orders.reduce((sum, order) => sum + parseFloat(order.total), 0);
    const totalOrders = orders.length;

    const expenses = await Expense.findAll({
      where: { storeId: req.user.storeId, ...dateFilter },
    });
    const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

    const profit = totalSales - totalExpenses;

    const totalCustomers = await Customer.count({
      where: { storeId: req.user.storeId },
    });

    const newCustomers = await Customer.count({
      where: { storeId: req.user.storeId, ...dateFilter },
    });

    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = {
            name: item.name,
            quantity: 0,
            revenue: 0,
          };
        }
        productSales[item.productId].quantity += item.quantity;
        productSales[item.productId].revenue += parseFloat(item.total);
      });
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    const salesByDay = {};
    orders.forEach(order => {
      const date = order.createdAt.toISOString().split('T')[0];
      if (!salesByDay[date]) {
        salesByDay[date] = { date, sales: 0, orders: 0 };
      }
      salesByDay[date].sales += parseFloat(order.total);
      salesByDay[date].orders += 1;
    });

    const salesTrend = Object.values(salesByDay).sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    );

    res.json({
      summary: {
        totalSales,
        totalOrders,
        totalExpenses,
        profit,
        totalCustomers,
        newCustomers,
        averageOrderValue: totalOrders > 0 ? totalSales / totalOrders : 0,
      },
      topProducts,
      salesTrend,
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

exports.getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate, groupBy } = req.query;
    const where = {
      storeId: req.user.storeId,
      status: 'completed',
    };

    if (startDate && endDate) {
      where.createdAt = { [Op.between]: [new Date(startDate), new Date(endDate)] };
    }

    const orders = await Order.findAll({
      where,
      include: [
        { model: Customer, attributes: ['name', 'phone'] },
        { model: User, as: 'Waiter', attributes: ['name'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    const summary = {
      totalOrders: orders.length,
      totalSales: orders.reduce((sum, o) => sum + parseFloat(o.total), 0),
      totalDiscount: orders.reduce((sum, o) => sum + parseFloat(o.discount), 0),
      totalTax: orders.reduce((sum, o) => sum + parseFloat(o.tax), 0),
      averageOrderValue: 0,
    };

    summary.averageOrderValue = summary.totalOrders > 0 
      ? summary.totalSales / summary.totalOrders 
      : 0;

    res.json({ orders, summary });
  } catch (error) {
    console.error('Get sales report error:', error);
    res.status(500).json({ error: 'Failed to fetch sales report' });
  }
};

exports.getStaffPerformance = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const where = {
      storeId: req.user.storeId,
      status: 'completed',
    };

    if (startDate && endDate) {
      where.createdAt = { [Op.between]: [new Date(startDate), new Date(endDate)] };
    }

    const orders = await Order.findAll({
      where,
      include: [{ model: User, as: 'Waiter', attributes: ['id', 'name'] }],
    });

    const staffStats = {};
    orders.forEach(order => {
      if (order.Waiter) {
        const staffId = order.Waiter.id;
        if (!staffStats[staffId]) {
          staffStats[staffId] = {
            id: staffId,
            name: order.Waiter.name,
            totalOrders: 0,
            totalSales: 0,
          };
        }
        staffStats[staffId].totalOrders += 1;
        staffStats[staffId].totalSales += parseFloat(order.total);
      }
    });

    const performance = Object.values(staffStats).sort((a, b) => b.totalSales - a.totalSales);

    res.json({ performance });
  } catch (error) {
    console.error('Get staff performance error:', error);
    res.status(500).json({ error: 'Failed to fetch staff performance' });
  }
};

exports.getInventoryReport = async (req, res) => {
  try {
    const products = await Product.findAll({
      where: { storeId: req.user.storeId, isActive: true },
      order: [['stock', 'ASC']],
    });

    const summary = {
      totalProducts: products.length,
      lowStockItems: products.filter(p => p.stock <= p.lowStockThreshold).length,
      outOfStockItems: products.filter(p => p.stock === 0).length,
      totalInventoryValue: products.reduce((sum, p) => 
        sum + (parseFloat(p.cost || p.price) * p.stock), 0
      ),
    };

    res.json({ products, summary });
  } catch (error) {
    console.error('Get inventory report error:', error);
    res.status(500).json({ error: 'Failed to fetch inventory report' });
  }
};
