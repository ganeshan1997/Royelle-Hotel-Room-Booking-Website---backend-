// IMPORTS
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const nodemailer = require("nodemailer");
require("dotenv").config();

const Contact = require("./models/Contact");

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json());
// ======================
// 🏨 ROOM MODEL
// ======================
const Room = require("./models/Room");

// ======================
// ✅ GET ALL ROOMS
// ======================
app.get("/api/rooms", async (req, res) => {
  try {
    const rooms = await Room.find();
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: "Error fetching rooms" });
  }
});

// ======================
// ✅ ADD ROOM
// ======================
app.post("/api/rooms", async (req, res) => {
  try {
    const newRoom = new Room(req.body);
    await newRoom.save();
    res.status(201).json(newRoom);
  } catch (err) {
    res.status(500).json({ message: "Error adding room" });
  }
});

// ======================
// ❌ DELETE ROOM
// ======================
app.delete("/api/rooms/:id", async (req, res) => {
  try {
    await Room.findByIdAndDelete(req.params.id);
    res.json({ message: "Room deleted successfully ✅" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed ❌" });
  }
});

// ======================
// ✏️ UPDATE ROOM
// ======================
app.put("/api/rooms/:id", async (req, res) => {
  try {
    const updated = await Room.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Update failed ❌" });
  }
});

// ======================
// ✅ CHECKOUT ROOM
// ======================
app.put("/api/admin/rooms/:id/checkout", async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) return res.status(404).json({ message: "Room not found" });

    room.status = "available";
    room.booking = null;

    await room.save();

    res.json({ message: "Room checked out successfully ✅" });
  } catch (err) {
    res.status(500).json({ message: "Checkout failed ❌" });
  }
});

// ======================
// ✅ EXTEND BOOKING
// ======================
app.put("/api/admin/rooms/:id/extend", async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room || !room.booking) {
      return res.status(400).json({ message: "No active booking ❌" });
    }

    const newDate = new Date(room.booking.checkout);
    newDate.setDate(newDate.getDate() + 1);

    room.booking.checkout = newDate;

    await room.save();

    res.json({ message: "Booking extended successfully ✅" });
  } catch (err) {
    res.status(500).json({ message: "Extend failed ❌" });
  }
});

// ======================
// 📩 EMAIL FUNCTION
// ======================
const sendEmail = async (data) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL,
      to: data.email,
      subject: "Dining Reservation Confirmed 🍽️",
      html: `
        <h2>Reservation Confirmed 🎉</h2>
        <p><b>Name:</b> ${data.name}</p>
        <p><b>Venue:</b> ${data.venue}</p>
        <p><b>Date:</b> ${data.date}</p>
        <p><b>Time:</b> ${data.time}</p>
        <p><b>Guests:</b> ${data.guests}</p>
        <p><b>Status:</b> ${data.paymentStatus}</p>
      `,
    });

    console.log("Email sent ✅");
  } catch (err) {
    console.log("Email error ❌", err);
  }
};

// ======================
// ✅ BOOK DINING API (FIXED)
// ======================
app.post("/api/book-dining", async (req, res) => {
  try {
    console.log("Dining booking:", req.body);

    // 1. Save to DB
    const newBooking = new Booking(req.body);
    await newBooking.save();

    // 2. Send Email
    await sendEmail(req.body);

    // 3. Response
    res.status(201).json({
      success: true,
      message: "Dining booking successful",
      data: newBooking
    });

  } catch (error) {
    console.error("Booking error:", error);
    res.status(500).json({
      success: false,
      message: "Booking failed"
    });
  }
});
// ======================
// 📩 CONTACT API (UPDATED)
// ======================
app.post("/api/contact/send", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // ✅ Validation
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    // ✅ Save to DB
    const newMessage = new Contact({
      name,
      email,
      message
    });

    await newMessage.save();

    // ✅ Send Email to Admin
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL,
      to: process.env.EMAIL, // admin receives message
      subject: "New Contact Message 📩",
      html: `
        <h3>New Message Received</h3>
        <p><b>Name:</b> ${name}</p>
        <p><b>Email:</b> ${email}</p>
        <p><b>Message:</b> ${message}</p>
      `,
    });

    res.status(201).json({
      success: true,
      message: "Message sent successfully ✅"
    });

  } catch (error) {
    console.error("Contact error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send message ❌"
    });
  }
});

await transporter.sendMail({
  from: process.env.EMAIL,
  to: email,
  subject: "We received your message ✅",
  html: `
    <h3>Thank you for contacting us!</h3>
    <p>Hi ${name},</p>
    <p>We have received your message and will get back to you soon.</p>
  `,
});