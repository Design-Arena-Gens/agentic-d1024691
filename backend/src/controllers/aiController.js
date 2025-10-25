const { AIInsight, Order, Product, Customer } = require('../models');
const { Op } = require('sequelize');

class AIService {
  static async generateForecast(storeId) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const orders = await Order.findAll({
      where: {
        storeId,
        status: 'completed',
        createdAt: { [Op.gte]: thirtyDaysAgo },
      },
    });

    const dailySales = {};
    orders.forEach(order => {
      const date = order.createdAt.toISOString().split('T')[0];
      if (!dailySales[date]) dailySales[date] = 0;
      dailySales[date] += parseFloat(order.total);
    });

    const avgDailySales = Object.values(dailySales).reduce((a, b) => a + b, 0) / 
      Object.keys(dailySales).length;

    const forecast = [];
    for (let i = 1; i <= 7; i++) {
      const date = new Date(Date.now() + i * 24 * 60 * 60 * 1000);
      const variation = (Math.random() - 0.5) * 0.2; // ±10% variation
      forecast.push({
        date: date.toISOString().split('T')[0],
        predictedSales: avgDailySales * (1 + variation),
      });
    }

    return forecast;
  }

  static async detectSlowMovingStock(storeId) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const orders = await Order.findAll({
      where: {
        storeId,
        status: 'completed',
        createdAt: { [Op.gte]: thirtyDaysAgo },
      },
    });

    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = 0;
        }
        productSales[item.productId] += item.quantity;
      });
    });

    const products = await Product.findAll({
      where: { storeId, isActive: true },
    });

    const slowMoving = products
      .filter(p => (productSales[p.id] || 0) < 5 && p.stock > 10)
      .map(p => ({
        id: p.id,
        name: p.name,
        stock: p.stock,
        soldInLast30Days: productSales[p.id] || 0,
      }));

    return slowMoving;
  }

  static async generateRestockSuggestions(storeId) {
    const products = await Product.findAll({
      where: {
        storeId,
        isActive: true,
        stock: { [Op.lte]: sequelize.col('low_stock_threshold') },
      },
    });

    return products.map(p => ({
      productId: p.id,
      name: p.name,
      currentStock: p.stock,
      threshold: p.lowStockThreshold,
      suggestedQuantity: Math.max(50, p.lowStockThreshold * 3),
    }));
  }

  static async detectPeakHours(storeId) {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const orders = await Order.findAll({
      where: {
        storeId,
        status: 'completed',
        createdAt: { [Op.gte]: sevenDaysAgo },
      },
    });

    const hourlyOrders = {};
    orders.forEach(order => {
      const hour = order.createdAt.getHours();
      if (!hourlyOrders[hour]) hourlyOrders[hour] = 0;
      hourlyOrders[hour] += 1;
    });

    const peakHours = Object.entries(hourlyOrders)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([hour, count]) => ({
        hour: parseInt(hour),
        orderCount: count,
        timeRange: `${hour}:00 - ${parseInt(hour) + 1}:00`,
      }));

    return peakHours;
  }

  static async calculateBusinessHealthScore(storeId) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    const orders = await Order.findAll({
      where: {
        storeId,
        status: 'completed',
        createdAt: { [Op.gte]: thirtyDaysAgo },
      },
    });

    const customers = await Customer.findAll({
      where: { storeId },
    });

    const products = await Product.findAll({
      where: { storeId, isActive: true },
    });

    const salesScore = Math.min(100, orders.length * 2); // 50 orders = 100
    const customerScore = Math.min(100, customers.length); // 100 customers = 100
    const inventoryScore = products.filter(p => p.stock > p.lowStockThreshold).length / 
      products.length * 100;

    const overallScore = (salesScore + customerScore + inventoryScore) / 3;

    return {
      overallScore: Math.round(overallScore),
      breakdown: {
        sales: Math.round(salesScore),
        customers: Math.round(customerScore),
        inventory: Math.round(inventoryScore),
      },
      insights: [
        salesScore < 50 ? 'Sales volume is below target' : 'Sales performance is good',
        customerScore < 50 ? 'Focus on customer acquisition' : 'Customer base is growing',
        inventoryScore < 70 ? 'Review inventory management' : 'Inventory is well-managed',
      ],
    };
  }

  static async answerQuery(storeId, query) {
    const lowerQuery = query.toLowerCase();

    if (lowerQuery.includes('profitable') || lowerQuery.includes('profit')) {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const orders = await Order.findAll({
        where: {
          storeId,
          status: 'completed',
          createdAt: { [Op.gte]: sevenDaysAgo },
        },
      });

      const productSales = {};
      orders.forEach(order => {
        order.items.forEach(item => {
          if (!productSales[item.name]) {
            productSales[item.name] = { revenue: 0, quantity: 0 };
          }
          productSales[item.name].revenue += parseFloat(item.total);
          productSales[item.name].quantity += item.quantity;
        });
      });

      const topProduct = Object.entries(productSales)
        .sort((a, b) => b[1].revenue - a[1].revenue)[0];

      if (topProduct) {
        return `The most profitable product last week was "${topProduct[0]}" with ₹${topProduct[1].revenue.toFixed(2)} in revenue from ${topProduct[1].quantity} units sold.`;
      }
      return 'No sales data available for the last week.';
    }

    if (lowerQuery.includes('best seller') || lowerQuery.includes('top selling')) {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const orders = await Order.findAll({
        where: {
          storeId,
          status: 'completed',
          createdAt: { [Op.gte]: thirtyDaysAgo },
        },
      });

      const productSales = {};
      orders.forEach(order => {
        order.items.forEach(item => {
          if (!productSales[item.name]) productSales[item.name] = 0;
          productSales[item.name] += item.quantity;
        });
      });

      const topSellers = Object.entries(productSales)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);

      if (topSellers.length > 0) {
        return `Top sellers this month: ${topSellers.map((p, i) => `${i + 1}. ${p[0]} (${p[1]} units)`).join(', ')}`;
      }
      return 'No sales data available.';
    }

    if (lowerQuery.includes('customer') || lowerQuery.includes('clients')) {
      const customers = await Customer.count({ where: { storeId } });
      const loyalCustomers = await Customer.count({
        where: { storeId, segment: { [Op.in]: ['loyal', 'vip'] } },
      });
      return `You have ${customers} total customers, including ${loyalCustomers} loyal/VIP customers.`;
    }

    return 'I can help you with sales insights, product performance, customer analytics, and business recommendations. Try asking about your most profitable products, best sellers, or customer statistics.';
  }
}

exports.getInsights = async (req, res) => {
  try {
    const insights = await AIInsight.findAll({
      where: { storeId: req.user.storeId },
      order: [['createdAt', 'DESC']],
      limit: 20,
    });

    res.json({ insights });
  } catch (error) {
    console.error('Get insights error:', error);
    res.status(500).json({ error: 'Failed to fetch insights' });
  }
};

exports.generateInsights = async (req, res) => {
  try {
    const storeId = req.user.storeId;

    const forecast = await AIService.generateForecast(storeId);
    const slowStock = await AIService.detectSlowMovingStock(storeId);
    const restockSuggestions = await AIService.generateRestockSuggestions(storeId);
    const peakHours = await AIService.detectPeakHours(storeId);
    const healthScore = await AIService.calculateBusinessHealthScore(storeId);

    const insights = [];

    if (forecast.length > 0) {
      insights.push(await AIInsight.create({
        storeId,
        type: 'forecast',
        title: 'Sales Forecast for Next 7 Days',
        description: `Predicted average daily sales: ₹${(forecast.reduce((a, b) => a + b.predictedSales, 0) / 7).toFixed(2)}`,
        data: { forecast },
        priority: 'medium',
      }));
    }

    if (slowStock.length > 0) {
      insights.push(await AIInsight.create({
        storeId,
        type: 'alert',
        title: 'Slow-Moving Stock Detected',
        description: `${slowStock.length} products have low sales velocity`,
        data: { products: slowStock },
        priority: 'high',
      }));
    }

    if (restockSuggestions.length > 0) {
      insights.push(await AIInsight.create({
        storeId,
        type: 'recommendation',
        title: 'Restock Recommendations',
        description: `${restockSuggestions.length} products need restocking`,
        data: { suggestions: restockSuggestions },
        priority: 'high',
      }));
    }

    if (peakHours.length > 0) {
      insights.push(await AIInsight.create({
        storeId,
        type: 'trend',
        title: 'Peak Business Hours Identified',
        description: `Busiest time: ${peakHours[0].timeRange}`,
        data: { peakHours },
        priority: 'medium',
      }));
    }

    insights.push(await AIInsight.create({
      storeId,
      type: 'recommendation',
      title: 'Business Health Score',
      description: `Overall score: ${healthScore.overallScore}/100`,
      data: healthScore,
      priority: healthScore.overallScore < 50 ? 'high' : 'medium',
    }));

    res.json({ insights, message: 'Insights generated successfully' });
  } catch (error) {
    console.error('Generate insights error:', error);
    res.status(500).json({ error: 'Failed to generate insights' });
  }
};

exports.askAI = async (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const answer = await AIService.answerQuery(req.user.storeId, query);

    res.json({ query, answer });
  } catch (error) {
    console.error('Ask AI error:', error);
    res.status(500).json({ error: 'Failed to process query' });
  }
};

exports.markInsightRead = async (req, res) => {
  try {
    const insight = await AIInsight.findOne({
      where: { id: req.params.id, storeId: req.user.storeId },
    });

    if (!insight) {
      return res.status(404).json({ error: 'Insight not found' });
    }

    await insight.update({ isRead: true });
    res.json({ insight });
  } catch (error) {
    console.error('Mark insight read error:', error);
    res.status(500).json({ error: 'Failed to mark insight as read' });
  }
};
