// config/db.js
// Connects to MongoDB and makes sure all unique indexes exist.

const mongoose = require("mongoose");
const models = require("../models");

async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI);
  // init() waits until the indexes of a model are ready
  await Promise.all(Object.values(models).map((model) => model.init()));
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}

module.exports = connectDB;
