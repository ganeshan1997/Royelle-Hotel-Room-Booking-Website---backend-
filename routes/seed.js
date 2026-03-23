const mongoose = require("mongoose");
const Room = require("./models/Room");
require("dotenv").config();

// Remove useNewUrlParser and useUnifiedTopology
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    await Room.deleteMany({}); // clear old data

    const categories = [
      { name: "normal", prefix: 100 },
      { name: "deluxe", prefix: 200 },
      { name: "suite", prefix: 300 },
    ];

    const rooms = categories.flatMap(({ name, prefix }) =>
      Array.from({ length: 20 }, (_, i) => ({
        room_id: String(prefix + i + 1), // 101–120, 201–220, 301–320
        category: name,
        status: "available",
      }))
    );

    await Room.insertMany(rooms);

    console.log("Seed data inserted: 60 rooms created (20 per category)");
    mongoose.connection.close();
  })
  .catch((err) => console.error(err));