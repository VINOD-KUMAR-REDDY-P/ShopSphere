const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error(err);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error.";

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed.";
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID.";
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists.";
  }

  res.status(statusCode).json({
    success: false,
    message:
      process.env.NODE_ENV === "production" &&
      statusCode >= 500
        ? "Internal server error."
        : message,
  });
};

module.exports = {
  notFound,
  errorHandler,
};