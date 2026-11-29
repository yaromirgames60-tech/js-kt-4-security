const express = require('express');
const db = require('../config/db');
const authenticate = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

const router = express.Router();

router.get('/', authenticate, requireRole('MODERATOR', 'ADMIN'), function (req, res) {
  const safe = db.users.map(function (u) {
    return { id: u.id, email: u.email, role: u.role };
  });
  res.json(safe);
});

module.exports = router;