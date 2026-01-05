const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = 3000;

// ✅ REQUIRED middleware
app.use(cors());
app.use(express.json());              // <-- MUST BE HERE
app.use(express.static("public"));    // <-- MUST BE HERE

mongoose.connect("mongodb://127.0.0.1:27017/hotelDB")
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error(err));

const bookingRoutes = require("./routes/bookings");
app.use("/api/bookings", bookingRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
