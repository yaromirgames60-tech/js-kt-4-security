const express = require('express');
const User = require('../models/User');
const { isValidEmail, isValidPassword } = require('../utils/validation');
const { signAccess, signRefresh, verifyRefresh } = require('../utils/jwt');
const authenticate = require('../middleware/auth');
const loginLimiter = require('../middleware/rateLimiter');

const router = express.Router();
const ALLOWED_ROLES = ['USER', 'MODERATOR', 'ADMIN'];

function setRefreshCookie(res, token) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

router.post('/register', async function (req, res, next) {
  try {
    const body = req.body || {};
    const email = body.email;
    const password = body.password;
    const role = body.role;
    if (!isValidEmail(email)) return res.status(400).json({ error: 'Invalid email' });
    if (!isValidPassword(password)) return res.status(400).json({ error: 'Password must be at least 6 characters' });
    if (User.findByEmail(email)) return res.status(409).json({ error: 'Email already registered' });
    const assignedRole = ALLOWED_ROLES.indexOf(role) !== -1 ? role : 'USER';
    const user = await User.create({ email: email, password: password, role: assignedRole });
    res.status(201).json({ id: user.id, email: user.email, role: user.role });
  } catch (e) { next(e); }
});

router.post('/login', loginLimiter, async function (req, res, next) {
  try {
    const body = req.body || {};
    const user = User.findByEmail(body.email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await User.verifyPassword(user, body.password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const payload = { sub: user.id, role: user.role };
    const accessToken = signAccess(payload);
    const refreshToken = signRefresh(payload);
    setRefreshCookie(res, refreshToken);
    res.json({ accessToken: accessToken, user: { id: user.id, email: user.email, role: user.role } });
  } catch (e) { next(e); }
});

router.post('/refresh', function (req, res) {
  const token = req.cookies && req.cookies.refreshToken;
  if (!token) return res.status(401).json({ error: 'No refresh token' });
  try {
    const payload = verifyRefresh(token);
    const user = User.findById(payload.sub);
    if (!user) return res.status(401).json({ error: 'Invalid refresh token' });
    const accessToken = signAccess({ sub: user.id, role: user.role });
    res.json({ accessToken: accessToken });
  } catch (e) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

router.post('/logout', function (req, res) {
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out' });
});

router.get('/me', authenticate, function (req, res) {
  const user = User.findById(req.user.id);
  res.json({ id: user.id, email: user.email, role: user.role });
});

module.exports = router;