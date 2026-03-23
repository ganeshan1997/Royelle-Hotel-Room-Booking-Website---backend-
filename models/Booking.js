const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  room_id: { type: Number, required: true }, // store room_id directly for easy lookup
  room: { type: mongoose.Schema.Types.ObjectId, ref: "Room" }, // optional reference

  bookedBy: { type: String, enum: ["customer", "admin"], required: true },

  customer_name: { type: String, required: true },
  customer_age: { type: Number },
  customer_address: { type: String },
  customer_mobileNo: { type: String, match: [/^\d{10}$/] },
  customer_aadharno: { type: String, sparse: true, unique: true },
  customer_emailId: { type: String, match: [/^\S+@\S+\.\S+$/] },

  check_in_date: { type: Date, required: true },
  check_out_date: { type: Date, required: true },

  // ✅ Add missing booking details
  category: { type: String, enum: ["normal", "deluxe", "suite"], required: true },
  adults: { type: Number, required: true },
  children: { type: Number, default: 0 },
  totalDays: { type: Number, default: 1 },
  amount: { type: Number, required: true },

  status: {
    type: String,
    enum: ["booked", "checked_in", "extended", "checked_out", "cancelled"],
    default: "booked"
  }
}, { timestamps: true });

module.exports = mongoose.model("Booking", bookingSchema);