const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { auth } = require('../middleware/auth');

router.get('/dashboard', auth, analyticsController.getDashboardStats);
router.get('/sales-report', auth, analyticsController.getSalesReport);
router.get('/staff-performance', auth, analyticsController.getStaffPerformance);
router.get('/inventory-report', auth, analyticsController.getInventoryReport);

module.exports = router;
