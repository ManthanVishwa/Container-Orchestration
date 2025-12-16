const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  // Docker-specific errors
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      error: err.message,
      reason: err.reason || "Docker operation failed",
    });
  }

  // Validation errors
  if (err.name === "ValidationError") {
    return res.status(400).json({
      error: "Validation Error",
      details: err.message,
    });
  }

  // Default error response
  res.status(500).json({
    error: "Internal Server Error",
    message:
      process.env.NODE_ENV === "development"
        ? err.message
        : "Something went wrong",
  });
};

export default errorHandler;
