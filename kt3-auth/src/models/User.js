const bcrypt = require('bcryptjs');
const db = require('../config/db');

class User {
  static async create(data) {
    const hash = await bcrypt.hash(data.password, 10);
    const user = {
      id: db.nextUserId(),
      email: data.email,
      password: hash,
      role: data.role || 'USER'
    };
    db.users.push(user);
    return user;
  }
  static findByEmail(email) {
    return db.users.find(function (u) { return u.email === email; });
  }
  static findById(id) {
    return db.users.find(function (u) { return u.id === id; });
  }
  static async verifyPassword(user, password) {
    return bcrypt.compare(password, user.password);
  }
}

module.exports = User;