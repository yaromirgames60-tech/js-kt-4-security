const users = [];
const posts = [];
let userId = 1;
let postId = 1;

module.exports = {
  users: users,
  posts: posts,
  nextUserId: function () { return userId++; },
  nextPostId: function () { return postId++; },
  reset: function () {
    users.length = 0;
    posts.length = 0;
    userId = 1;
    postId = 1;
  }
};