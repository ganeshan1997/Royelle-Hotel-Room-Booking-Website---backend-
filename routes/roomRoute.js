const express = require("express");
const Room = require("../models/Room.js");
const { authMiddleware, adminOnly } = require("../middleware/auth.js");

const router = express.Router();

// Get all rooms
router.get("/", async (req, res) => {
  try {
    const rooms = await Room.find().sort({ room_id: 1 });
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single room
router.get("/:roomId", async (req, res) => {
  try {
    const roomId = req.params.roomId; // ✅ FIXED

    const room = await Room.findOne({ room_id: roomId });
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create room
router.post("/", authMiddleware, adminOnly, async (req, res) => {
  try {
    const roomId = req.body.room_id;

    const existing = await Room.findOne({ room_id: roomId });
    if (existing) {
      return res.status(400).json({ message: "Room already exists" });
    }

    const room = await Room.create({
      room_id: roomId,
      category: req.body.category,
      status: req.body.status || "available",
      adult_rate: req.body.adult_rate,
      child_rate: req.body.child_rate
    });

    res.status(201).json(room);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update room
router.put("/:roomId", authMiddleware, adminOnly, async (req, res) => {
  try {
    const roomId = req.params.roomId; // ✅ FIXED

    const room = await Room.findOneAndUpdate(
      { room_id: roomId },
      req.body,
      { new: true }
    );

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json(room);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete room
router.delete("/:roomId", authMiddleware, adminOnly, async (req, res) => {
  try {
    const roomId = req.params.roomId; // ✅ FIXED

    const room = await Room.findOneAndDelete({ room_id: roomId });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json({ message: "Room deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;