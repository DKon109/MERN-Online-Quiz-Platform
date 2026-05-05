const { errorResponse } = require('../utils/apiResponse');

function notFoundHandler(req, res, next) {
  return errorResponse(res, `Route not found: ${req.originalUrl}`, 404, 'Route not found');
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  if (statusCode >= 500) {
    console.error(err);
  }

  return errorResponse(res, message, statusCode, err.name || 'Error');
}

module.exports = {
  notFoundHandler,
  errorHandler
};
