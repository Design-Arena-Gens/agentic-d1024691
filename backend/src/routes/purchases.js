const express = require('express');
const router = express.Router();
const purchaseController = require('../controllers/purchaseController');
const { auth } = require('../middleware/auth');

router.post('/', auth, purchaseController.createPurchase);
router.get('/', auth, purchaseController.getPurchases);
router.get('/:id', auth, purchaseController.getPurchase);
router.put('/:id/payment', auth, purchaseController.updatePurchasePayment);

module.exports = router;
