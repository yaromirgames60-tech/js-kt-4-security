const express = require('express');
const User = require('../models/User');
const authenticate = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

const router = express.Router();
const ALLOWED_ROLES = ['USER', 'MODERATOR', 'ADMIN'];

router.patch('/users/:id/role', authenticate, requireRole('ADMIN'), function (req, res) {
  const user = User.findById(Number(req.params.id));
  if (!user) return res.status(404).json({ error: 'Not found' });
  const body = req.body || {};
  if (ALLOWED_ROLES.indexOf(body.role) === -1) {
    return res.status(400).json({ error: 'Invalid role' });
  }
  user.role = body.role;
  res.json({ id: user.id, email: user.email, role: user.role });
});

module.exports = router;