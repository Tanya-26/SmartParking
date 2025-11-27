const mongoose = require("mongoose");

const slotSchema = new mongoose.Schema({
  slotNumber: Number,
  isBooked: Boolean,
  username: String,
  vehicleType: String,
  hours: Number,
  fee: Number
});

module.exports = mongoose.model("Slot", slotSchema);
