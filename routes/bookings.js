const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

// Room rates
const rates = {
  Standard: 100,
  Deluxe: 150,
  Suite: 200
};

// Helper: calculate total cost
function calculateCost(roomType, checkIn, checkOut) {
  if (!rates[roomType]) return 0;

  const days = Math.ceil(
    (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)
  );

  if (days <= 0) return 0;
  return days * rates[roomType];
}

/* ================= CREATE ================= */
router.post('/', async (req, res) => {
  console.log("REQ BODY =", req.body); // 🔥 DEBUG
  try {
    const { name, email, checkInDate, checkOutDate, roomType, guests } = req.body;

    // Validation
    if (!name || !email || !checkInDate || !checkOutDate || !roomType || !guests) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (!rates[roomType]) {
      return res.status(400).json({ error: 'Invalid room type' });
    }

    if (new Date(checkOutDate) <= new Date(checkInDate)) {
      return res.status(400).json({ error: 'Check-out must be after check-in' });
    }

    const totalCost = calculateCost(roomType, checkInDate, checkOutDate);

    const booking = new Booking({
      name,
      email,
      checkInDate,
      checkOutDate,
      roomType,
      guests,
      totalCost
    });

    await booking.save();
    res.status(201).json(booking);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save booking' });
  }
});

/* ================= READ ================= */
router.get('/', async (req, res) => {
  try {
    const bookings = await Booking.find();
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

/* ================= UPDATE ================= */
router.put('/:id', async (req, res) => {
  try {
    const { name, email, checkInDate, checkOutDate, roomType, guests } = req.body;

    if (!rates[roomType]) {
      return res.status(400).json({ error: 'Invalid room type' });
    }

    const totalCost = calculateCost(roomType, checkInDate, checkOutDate);

    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      { name, email, checkInDate, checkOutDate, roomType, guests, totalCost },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json(updated);

  } catch (err) {
    res.status(500).json({ error: 'Failed to update booking' });
  }
});

/* ================= DELETE ================= */
router.delete('/:id', async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Booking deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete booking' });
  }
});

module.exports = router;
