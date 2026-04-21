// Central error handler
function errorHandler(err, req, res, next) {
  console.error("❌ Error:", err.message);
  console.error(err.stack);

  const status = err.statusCode || err.status || 500;
  const message = err.message || "Internal server error";

  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}

module.exports = { errorHandler };
