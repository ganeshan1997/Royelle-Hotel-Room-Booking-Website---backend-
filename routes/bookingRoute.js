// routes/BookingRoute.js
const express = require("express");
const Booking = require("../models/Booking.js");
const Room = require("../models/Room.js");
const { authMiddleware, adminOnly } = require("../middleware/auth.js");

const router = express.Router();

// -------------------- Get all bookings (admin only) --------------------
router.get("/", authMiddleware, adminOnly, async (req, res) => {
  try {
    const bookings = await Booking.find().populate("room");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch bookings", error: err.message });
  }
});

// -------------------- Delete booking --------------------
router.delete("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    await Room.findOneAndUpdate({ room_id: booking.room_id }, { status: "available" });
    res.json({ message: "Booking deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error removing booking", error: err.message });
  }
});

// -------------------- Book a room (admin/customer) --------------------
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      room_id,
      customer_emailId,
      customer_mobileNo,
      customer_name,
      check_in_date,
      check_out_date,
      adults,
      children
    } = req.body;

    const room = await Room.findOne({ room_id });
    if (!room || room.status !== "available") {
      return res.status(400).json({ message: "Room not available" });
    }

    // Category-based pricing table
    const categoryPricing = {
      luxury: { adult: 2000, child: 500 },
      deluxe: { adult: 4500, child: 1000 },
      suite: { adult: 6500, child: 2000 }
    };

    const adultsNum = parseInt(adults, 10) || 0;
    const childrenNum = parseInt(children, 10) || 0;

    // Use category pricing if available, otherwise fallback to room rates
    const pricing = categoryPricing[room.category] || {
      adult: room.adult_rate || 0,
      child: room.child_rate || 0
    };
    const inDate = new Date(check_in_date);
    const outDate = new Date(check_out_date);
    const diffDays = Math.ceil((outDate - inDate) / (1000 * 60 * 60 * 24));
    const totalDays = diffDays > 0 ? diffDays : 1;

    const amount = ((adultsNum * pricing.adult) + (childrenNum * pricing.child)) * totalDays;

    const booking = await Booking.create({
      room_id,
      room: room._id,
      customer_name,
      customer_emailId,
      customer_mobileNo,
      check_in_date,
      check_out_date,
      category: room.category,
      adults: adultsNum,
      children: childrenNum,
      amount,
      totalDays,
      status: "booked",
      bookedBy: req.user.role
    });

    await Room.findOneAndUpdate({ room_id }, { status: "booked" });

    res.json({ message: "Room booked", booking });
  } catch (err) {
    res.status(400).json({ message: "Booking failed", error: err.message });
  }
});

// -------------------- Update booking --------------------
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { customer_name, customer_emailId, customer_mobileNo, adults, children, check_in_date, check_out_date, category, status } = req.body;

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Update fields if provided
    if (customer_name) booking.customer_name = customer_name;
    if (customer_emailId) booking.customer_emailId = customer_emailId;
    if (customer_mobileNo) booking.customer_mobileNo = customer_mobileNo;
    if (adults !== undefined) booking.adults = parseInt(adults, 10);
    if (children !== undefined) booking.children = parseInt(children, 10);
    if (check_in_date) booking.check_in_date = check_in_date;
    if (check_out_date) booking.check_out_date = check_out_date;
    if (category) booking.category = category;
    if (status) booking.status = status;

    // Recalculate amount if adults/children/category changed
    const categoryPricing = {
      normal: { adult: 2000, child: 500 },
      deluxe: { adult: 4500, child: 1000 },
      suite: { adult: 6500, child: 2000 }
    };

    const inDate = new Date(booking.check_in_date);
    const outDate = new Date(booking.check_out_date);
    const diffDays = Math.ceil((outDate - inDate) / (1000 * 60 * 60 * 24));
    const totalDays = diffDays > 0 ? diffDays : 1;

    const pricing = categoryPricing[booking.category];
    booking.amount = ((booking.adults * pricing.adult) + (booking.children * pricing.child)) * totalDays;
    booking.totalDays = totalDays;


    await booking.save();

      // Sync room status with booking status
      await Room.findOneAndUpdate(
        { room_id: booking.room_id },
        { status: booking.status }
      );


    res.json({ message: "Booking updated successfully", booking });
  } catch (err) {
    res.status(400).json({ message: "Update failed", error: err.message });
  }
});

module.exports = router;