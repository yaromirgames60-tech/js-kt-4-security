const { verifyAccess } = require('../utils/jwt');
const User = require('../models/User');

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const parts = header.split(' ');
  const scheme = parts[0];
  const token = parts[1];
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const payload = verifyAccess(token);
    const user = User.findById(payload.sub);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    req.user = { id: user.id, email: user.email, role: user.role };
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = authenticate;