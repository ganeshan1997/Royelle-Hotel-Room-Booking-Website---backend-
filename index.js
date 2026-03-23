const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db.js');
const { authRoutes, ensureAdminExist } = require('./routes/authRoute.js');
const bookingRoutes = require('./routes/bookingRoute.js');
const customerRoutes = require('./routes/customerRoute.js');
const roomRoutes = require('./routes/roomRoute.js');   // use the router, not the model
const Room = require('./models/Room.js');              // import Room model for seeding
const adminRoomRoutes = require("./routes/adminRoomRoute.js");
const diningRoutes = require("./routes/diningRoute.js");

dotenv.config();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/rooms', roomRoutes);
app.use("/api/admin/rooms", adminRoomRoutes);
app.use("/api/admin/bookings", bookingRoutes);
app.use("/api/dining", diningRoutes);

// Auto-seed default rooms if none exist
const seedRoomsIfEmpty = async () => {
  const count = await Room.countDocuments();   // check Room collection, not Booking
  if (count === 0) {
    await Room.insertMany([
      { room_id: 101, category: "normal", status: "available" },
      { room_id: 102, category: "normal", status: "available" },
      { room_id: 201, category: "deluxe", status: "available" },
      { room_id: 202, category: "deluxe", status: "available" },
      { room_id: 301, category: "suite", status: "available" },
      { room_id: 302, category: "suite", status: "available" },
    ]);
    console.log("Seed data inserted: default rooms created");
  }
};

// Start server
const start = async () => {
  try {
    await connectDB();
    await ensureAdminExist();
    await seedRoomsIfEmpty();

    const port = process.env.PORT || 4000;
    app.listen(port, () => console.log(`Server running on port ${port}`));
  } catch (err) {
    console.error("Server failed to start:", err.message);
    process.exit(1);
  }
};

start();