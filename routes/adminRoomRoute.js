const express = require("express");
const Booking = require("../models/Booking.js");
const Room = require("../models/Room.js");
const { authMiddleware, adminOnly } = require("../middleware/auth.js");

const router = express.Router();

// ======================
// ✅ GET ROOM + BOOKING
// ======================
router.get("/:roomId", authMiddleware, adminOnly, async (req, res) => {
  try {
    const roomId = req.params.roomId;

    console.log("Fetching room:", roomId); // 🔍 debug

    // ✅ Find room
    const room = await Room.findOne({ room_id: roomId });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    // ✅ Find booking (SAFE)
    let booking = null;
    try {
      booking = await Booking.findOne({ room_id: roomId });
    } catch (err) {
      console.log("Booking error:", err.message);
    }

    res.status(200).json({
      success: true,
      room,
      booking,
    });

  } catch (err) {
    console.error("❌ GET admin room error:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
});

// ======================
// ✅ CHECKOUT
// ======================
router.put("/:roomId/checkout", authMiddleware, adminOnly, async (req, res) => {
  try {
    const roomId = req.params.roomId;

    const booking = await Booking.findOneAndUpdate(
      { room_id: roomId },
      { status: "checked_out" },
      { new: true }
    );

    const room = await Room.findOneAndUpdate(
      { room_id: roomId },
      { status: "available" },
      { new: true }
    );

    res.json({
      success: true,
      message: `Room ${roomId} checked out`,
      booking,
      room,
    });

  } catch (err) {
    console.error("❌ Checkout error:", err);
    res.status(500).json({ message: err.message });
  }
});

// ======================
// ✅ EXTEND
// ======================
router.put("/:roomId/extend", authMiddleware, adminOnly, async (req, res) => {
  try {
    const roomId = req.params.roomId;

    const booking = await Booking.findOneAndUpdate(
      { room_id: roomId },
      { status: "extended" },
      { new: true }
    );

    const room = await Room.findOneAndUpdate(
      { room_id: roomId },
      { status: "extended" },
      { new: true }
    );

    res.json({
      success: true,
      message: `Room ${roomId} extended`,
      booking,
      room,
    });

  } catch (err) {
    console.error("❌ Extend error:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;