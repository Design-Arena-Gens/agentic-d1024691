const { Feedback, Customer, Order } = require('../models');

const analyzeSentiment = (comment) => {
  if (!comment) return 'neutral';
  
  const positive = ['good', 'great', 'excellent', 'amazing', 'love', 'best', 'wonderful'];
  const negative = ['bad', 'poor', 'terrible', 'worst', 'hate', 'awful', 'disappointing'];
  
  const lowerComment = comment.toLowerCase();
  const positiveCount = positive.filter(word => lowerComment.includes(word)).length;
  const negativeCount = negative.filter(word => lowerComment.includes(word)).length;
  
  if (positiveCount > negativeCount) return 'positive';
  if (negativeCount > positiveCount) return 'negative';
  return 'neutral';
};

exports.createFeedback = async (req, res) => {
  try {
    const { rating, comment, customerId, orderId, type } = req.body;

    const sentiment = analyzeSentiment(comment);

    const feedback = await Feedback.create({
      storeId: req.user.storeId,
      customerId,
      orderId,
      rating,
      comment,
      sentiment,
      type: type || 'csat',
    });

    res.status(201).json({ feedback });
  } catch (error) {
    console.error('Create feedback error:', error);
    res.status(500).json({ error: 'Failed to create feedback' });
  }
};

exports.getFeedback = async (req, res) => {
  try {
    const { sentiment, type } = req.query;
    const where = { storeId: req.user.storeId };

    if (sentiment) where.sentiment = sentiment;
    if (type) where.type = type;

    const feedback = await Feedback.findAll({
      where,
      include: [
        { model: Customer, attributes: ['name', 'phone'] },
        { model: Order, attributes: ['orderNumber'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    const stats = {
      total: feedback.length,
      averageRating: feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length || 0,
      positive: feedback.filter(f => f.sentiment === 'positive').length,
      neutral: feedback.filter(f => f.sentiment === 'neutral').length,
      negative: feedback.filter(f => f.sentiment === 'negative').length,
    };

    res.json({ feedback, stats });
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ error: 'Failed to fetch feedback' });
  }
};
