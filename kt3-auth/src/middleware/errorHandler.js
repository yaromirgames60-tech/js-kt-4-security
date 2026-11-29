module.exports = function (err, req, res, next) {
  const isProd = process.env.NODE_ENV === 'production';
  const status = err.status || 500;
  const body = { error: err.message || 'Internal Server Error' };
  if (!isProd && err.stack) body.stack = err.stack;
  res.status(status).json(body);
};