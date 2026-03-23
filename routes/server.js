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
// ✅ DB CONNECTION
// ======================
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch(err => console.log("DB Error:", err));

// ======================
// ✅ BOOKING MODEL
// ======================
const BookingSchema = new mongoose.Schema({
  venue: String,
  date: String,
  time: String,
  guests: Number,
  name: String,
  email: String,
  phone: String,
  paymentStatus: { type: String, default: "Pay at Hotel" },
}, { timestamps: true });

const Booking = mongoose.model("Booking", BookingSchema);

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