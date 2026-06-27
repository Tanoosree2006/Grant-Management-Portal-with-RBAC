const express = require('express');
const router = express.Router();
const grantController = require('../controllers/grantController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

router.post('/', authenticate, authorize(['ADMIN', 'GRANTOR']), grantController.createGrant);
router.get('/', authenticate, grantController.getAllGrants);
router.get('/:id', authenticate, grantController.getGrantById);
router.put('/:id', authenticate, authorize(['ADMIN', 'GRANTOR']), grantController.updateGrant);
router.delete('/:id', authenticate, authorize(['ADMIN', 'GRANTOR']), grantController.deleteGrant);
router.post('/:id/apply', authenticate, authorize(['GRANTEE']), grantController.applyForGrant);
router.get('/:id/applications', authenticate, authorize(['ADMIN', 'GRANTOR']), grantController.getGrantApplications);

module.exports = router;
