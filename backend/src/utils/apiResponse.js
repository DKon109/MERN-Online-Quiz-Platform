// Assignment-wide response envelope for successful API calls.
export function sendSuccess(res, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data
  });
}

// Optional `data` supports structured validation details such as bulk import errors.
export function sendError(res, error, statusCode = 400, data) {
  const body = {
    success: false,
    error
  };

  if (data !== undefined) {
    body.data = data;
  }

  return res.status(statusCode).json(body);
}
