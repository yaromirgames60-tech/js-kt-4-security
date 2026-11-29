const express = require('express');
const Post = require('../models/Post');
const authenticate = require('../middleware/auth');

const router = express.Router();

function canModify(user, post) {
  return post.authorId === user.id || user.role === 'MODERATOR' || user.role === 'ADMIN';
}

router.get('/', authenticate, function (req, res) {
  res.json(Post.findAll());
});

router.post('/', authenticate, function (req, res, next) {
  try {
    const body = req.body || {};
    if (!body.title || typeof body.title !== 'string') {
      return res.status(400).json({ error: 'Title required' });
    }
    const post = Post.create({
      title: body.title,
      content: body.content || '',
      authorId: req.user.id
    });
    res.status(201).json(post);
  } catch (e) { next(e); }
});

router.patch('/:id', authenticate, function (req, res) {
  const post = Post.findById(Number(req.params.id));
  if (!post) return res.status(404).json({ error: 'Not found' });
  if (!canModify(req.user, post)) return res.status(403).json({ error: 'Forbidden' });
  const body = req.body || {};
  const updates = {};
  if (body.title !== undefined) updates.title = body.title;
  if (body.content !== undefined) updates.content = body.content;
  const updated = Post.update(post.id, updates);
  res.json(updated);
});

router.delete('/:id', authenticate, function (req, res) {
  const post = Post.findById(Number(req.params.id));
  if (!post) return res.status(404).json({ error: 'Not found' });
  if (!canModify(req.user, post)) return res.status(403).json({ error: 'Forbidden' });
  Post.delete(post.id);
  res.status(204).end();
});

module.exports = router;