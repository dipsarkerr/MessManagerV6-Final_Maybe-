// utils/httpError.js
// Makes an error with a status code. Usage: throw httpError(404, "Mess not found.");

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

module.exports = httpError;
