function successResponse(res, data = null, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    error: null
  });
}

function errorResponse(res, message = 'Something went wrong', statusCode = 500, details = null) {
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
    error: details
  });
}

module.exports = {
  successResponse,
  errorResponse
};
