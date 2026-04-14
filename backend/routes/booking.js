// routes/booking.js
const router = require("express").Router();

let bookings = [];
let seats = Array(50).fill(false); // false = available

// Select Seats
router.post("/select-seat", (req, res) => {
  const { seatNumber } = req.body;

  if (seats[seatNumber]) {
    return res.json({ message: "Seat already booked" });
  }

  seats[seatNumber] = true;

  res.json({ message: "Seat selected" });
});

// Book Tickets
router.post("/book", (req, res) => {
  const { user, movie, seatsSelected } = req.body;

  const booking = {
    id: bookings.length + 1,
    user,
    movie,
    seats: seatsSelected
  };

  bookings.push(booking);

  res.json({ message: "Booking Confirmed", booking });
});

// Make Payment
router.post("/payment", (req, res) => {
  const { amount } = req.body;

  res.json({
    message: "Payment Successful",
    amount
  });
});

module.exports = router;