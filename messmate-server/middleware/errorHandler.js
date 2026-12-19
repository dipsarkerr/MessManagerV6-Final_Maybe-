// middleware/errorHandler.js
// The one place where errors become a JSON answer: { message } with a status code.
// Express 5 sends errors from async controllers here automatically.

function notFound(req, res) {
  res.status(404).json({ message: "This address does not exist." });
}

// Express knows this is an error handler because it has 4 parameters
function errorHandler(error, req, res, next) {
  let status = error.status || 500;
  let message = error.message;

  if (error.name === "ValidationError") {
    status = 400; // Mongoose: a field is missing or wrong
    message = Object.values(error.errors)[0].message;
  } else if (error.name === "CastError") {
    status = 400; // Mongoose: the id in the address is not a valid id
    message = "Invalid id.";
  } else if (error.code === 11000) {
    status = 409; // MongoDB: a unique index refused a duplicate
    message = "This record already exists.";
  } else if (status === 500) {
    console.error(error);
    message = "Something went wrong on the server.";
  }

  res.status(status).json({ message });
}

module.exports = { notFound, errorHandler };
