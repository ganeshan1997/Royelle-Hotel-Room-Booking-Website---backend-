const express = require("express");
const router = express.Router();

// POST Dining Booking
router.post("/book-dining", async (req, res) => {
  try {
    console.log("Dining booking:", req.body);

    res.status(200).json({
      success: true,
      message: "Dining booking successful"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error booking dining"
    });
  }
});

module.exports = router;