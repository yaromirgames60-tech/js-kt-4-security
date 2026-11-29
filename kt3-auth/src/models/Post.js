const db = require('../config/db');

class Post {
  static create(data) {
    const post = {
      id: db.nextPostId(),
      title: data.title,
      content: data.content || '',
      authorId: data.authorId,
      createdAt: new Date()
    };
    db.posts.push(post);
    return post;
  }
  static findAll() {
    return db.posts.slice();
  }
  static findById(id) {
    return db.posts.find(function (p) { return p.id === id; });
  }
  static update(id, data) {
    const post = db.posts.find(function (p) { return p.id === id; });
    if (!post) return null;
    Object.assign(post, data);
    return post;
  }
  static delete(id) {
    const idx = db.posts.findIndex(function (p) { return p.id === id; });
    if (idx === -1) return false;
    db.posts.splice(idx, 1);
    return true;
  }
}

module.exports = Post;