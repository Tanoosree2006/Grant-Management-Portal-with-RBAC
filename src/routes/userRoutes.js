const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.post('/:userId/roles', authenticate, authorize(['ADMIN']), userController.assignRole);

module.exports = router;
