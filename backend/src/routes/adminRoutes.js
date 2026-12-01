const express = require('express');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/rbac');
const { Roles } = require('../utils/constants');
const { getSummary, toggleUserActive } = require('../controllers/adminController');

const router = express.Router();

router.use(authenticate, requireRole(Roles.ADMIN));
router.get('/summary', getSummary);
router.patch('/users/:id/toggle-active', toggleUserActive);

module.exports = router;
