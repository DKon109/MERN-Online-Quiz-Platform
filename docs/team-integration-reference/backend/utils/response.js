const { successResponse, errorResponse } = require('./apiResponse');

const ok = (res, data, status = 200, message = 'Success') => {
  return successResponse(res, data, message, status);
};

const fail = (res, error, status = 400) => {
  return errorResponse(res, error, status, error);
};

module.exports = {
  ok,
  fail
};
