const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const { connectDB } = require("./config/db.js");
const { authRoutes, ensureAdminExist } = require("./routes/authRoute.js");

const bookingRoutes = require("./routes/bookingRoute.js");
const customerRoutes = require("./routes/customerRoute.js");
const roomRoutes = require("./routes/roomRoute.js");
const adminRoomRoutes = require("./routes/adminRoomRoute.js");
const diningRoutes = require("./routes/diningRoute.js");

const Room = require("./models/Room.js");

dotenv.config();
const app = express();

// ======================
// ✅ MIDDLEWARE
// ======================
app.use(cors());
app.use(express.json());

// ======================
// ✅ ROUTES (FIXED ORDER)
// ======================
app.use("/api/auth", authRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/bookings", bookingRoutes);

// ✅ ROOM ROUTES
app.use("/api/rooms", roomRoutes);

// ✅ ADMIN ROUTES
app.use("/api/admin/rooms", adminRoomRoutes);
app.use("/api/admin/bookings", bookingRoutes);

// ✅ DINING
app.use("/api/dining", diningRoutes);

// ======================
// ✅ CONTACT ROUTE (ADD THIS if missing)
// ======================
const contactRoute = require("./routes/contactRoute.js");
app.use("/api/contact", contactRoute);

// ======================
// ✅ SEED ROOMS (FIXED TYPE)
// ======================
const seedRoomsIfEmpty = async () => {
  const count = await Room.countDocuments();

  if (count === 0) {
    await Room.insertMany([
      { room_id: "101", category: "luxury", status: "available" },
      { room_id: "102", category: "luxury", status: "available" },
      { room_id: "201", category: "deluxe", status: "available" },
      { room_id: "202", category: "deluxe", status: "available" },
      { room_id: "301", category: "suite", status: "available" },
      { room_id: "302", category: "suite", status: "available" },
       { room_id: "103", category: "luxury", status: "available" },
        { room_id: "104", category: "luxury", status: "available" },
         { room_id: "105", category: "luxury", status: "available" },
          { room_id: "203", category: "deluxe", status: "available" },
        { room_id: "204", category: "deluxe", status: "available" },
         { room_id: "205", category: "deluxe", status: "available" },
          { room_id: "303", category: "suite", status: "available" },
           { room_id: "304", category: "suite", status: "available" },
            { room_id: "304", category: "suite", status: "available" },
    ]);

    console.log("Seed data inserted: default rooms created");
  }
};

// ======================
// ✅ SERVER START
// ======================
const start = async () => {
  try {
    await connectDB();
    await ensureAdminExist();
    await seedRoomsIfEmpty();

    const port = process.env.PORT || 5000; // ✅ use 5000 (consistent)
    app.listen(port, () =>
      console.log(`🚀 Server running on port ${port}`)
    );
  } catch (err) {
    console.error("❌ Server failed:", err.message);
    process.exit(1);
  }
};

start();