export function sendSuccess(res, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data
  });
}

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
