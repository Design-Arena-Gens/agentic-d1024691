const express = require('express');
const router = express.Router();
const tableController = require('../controllers/tableController');
const { auth } = require('../middleware/auth');

router.post('/', auth, tableController.createTable);
router.get('/', auth, tableController.getTables);
router.get('/:id', auth, tableController.getTable);
router.put('/:id', auth, tableController.updateTable);
router.delete('/:id', auth, tableController.deleteTable);

module.exports = router;
