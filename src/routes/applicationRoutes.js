const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.get('/applications', authenticate, authorize(['ADMIN', 'GRANTOR', 'GRANTEE']), applicationController.getMyApplications);
router.get('/applications/:id', authenticate, authorize(['ADMIN', 'GRANTOR', 'GRANTEE']), applicationController.getApplicationById);

module.exports = router;
