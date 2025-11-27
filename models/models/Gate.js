const mongoose = require("mongoose");

const gateSchema = new mongoose.Schema({
  email: String,
  authorized: Boolean
});

module.exports = mongoose.model("Gate", gateSchema);
