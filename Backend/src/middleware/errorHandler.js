// PostgreSQL error codes caused by bad input
const DB_ERRORS = {
  23505: [409, "This record already exists"],
  23514: [400, "A value is outside the allowed range"],
  23503: [400, "Related record does not exist"],
  22001: [400, "A value is too long"],
  22003: [400, "A number is out of range"],
  22007: [400, "Invalid date or time"],
  22008: [400, "Invalid date or time"],
  "22P02": [400, "Invalid value"],
};

export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON in the request body" });
  }
  if (DB_ERRORS[err.code]) {
    const [status, message] = DB_ERRORS[err.code];
    return res.status(status).json({ message });
  }
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    message: status < 500 ? err.message : "Something went wrong on the server",
  });
}
