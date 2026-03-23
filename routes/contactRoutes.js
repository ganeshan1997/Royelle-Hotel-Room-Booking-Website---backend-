import express from "express";
import Contact from "../models/Contact.js";

const router = express.Router();

// SAVE MESSAGE
router.post("/send", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    const newMessage = new Contact({ name, email, message });
    await newMessage.save();

    res.status(201).json({ message: "Message saved successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to save message" });
  }
});

export default router;