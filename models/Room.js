const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({
  name: String,
  price: Number,
  status: {
    type: String,
    default: "available",
  },
  booking: {
    name: String,
    mobile: String,
    checkin: Date,
    checkout: Date,
  },
}, { timestamps: true });

module.exports = mongoose.model("Room", roomSchema);