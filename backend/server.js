require("dotenv").config();
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const QRCode = require("qrcode");
const Razorpay = require("razorpay");
const path = require("path");
const app = express();
const pool = require("./db");

const JWT_SECRET = process.env.JWT_SECRET || "cinevault_secret_2025";
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "YOUR_KEY",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "YOUR_SECRET"
});
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
transporter.verify(function (error, success) {
  if (error) {
    console.log("❌ Email error:", error);
  } else {
    console.log("✅ Email server ready");
  }
});

// Auth middleware
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
}

// Auto-create tables
async function initDB() {
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, email VARCHAR(255) UNIQUE NOT NULL, password VARCHAR(255) NOT NULL, name VARCHAR(255), created_at TIMESTAMP DEFAULT NOW())`);
    await pool.query(`CREATE TABLE IF NOT EXISTS movies (id SERIAL PRIMARY KEY, name VARCHAR(255) NOT NULL, genre VARCHAR(100), rating DECIMAL(3,1), duration VARCHAR(50), price DECIMAL(10,2), badge VARCHAR(50), description TEXT, created_at TIMESTAMP DEFAULT NOW())`);
    await pool.query(`CREATE TABLE IF NOT EXISTS bookings (id SERIAL PRIMARY KEY, user_id INTEGER, movie_id INTEGER, movie_name VARCHAR(255), seats TEXT, showtime VARCHAR(50) DEFAULT '2:00 PM', booked_at TIMESTAMP DEFAULT NOW())`);
    await pool.query(`CREATE TABLE IF NOT EXISTS seats (id SERIAL PRIMARY KEY, seat_number INTEGER NOT NULL, movie_id INTEGER DEFAULT 1, showtime VARCHAR(50) DEFAULT '2:00 PM', is_booked BOOLEAN DEFAULT false, created_at TIMESTAMP DEFAULT NOW(), UNIQUE(seat_number, movie_id, showtime))`);
    
    const userCount = await pool.query("SELECT COUNT(*) FROM users");
    if (parseInt(userCount.rows[0].count) === 0) {
      await pool.query(`INSERT INTO users (email, password, name) VALUES ('demo@cinevault.com', 'demo123', 'Demo User'), ('admin@cinevault.com', 'admin123', 'Admin User')`);
    }
    
    const movieCount = await pool.query("SELECT COUNT(*) FROM movies");
    if (parseInt(movieCount.rows[0].count) === 0) {
      await pool.query(`INSERT INTO movies (name, genre, rating, duration, price, badge, description) VALUES ('Oppenheimer', 'Drama', 9.0, '3h 00m', 14.99, 'hot', 'The story of J. Robert Oppenheimer.'), ('Stellar Drift', 'Sci-Fi', 9.1, '2h 28m', 14.99, 'hot', 'Space odyssey.'), ('Neon Requiem', 'Action', 8.3, '2h 10m', 14.99, 'new', 'Cyberpunk thriller.'), ('The Last Symphony', 'Drama', 8.7, '2h 15m', 12.99, 'new', 'Final performance.'), ('Quantum Paradox', 'Sci-Fi', 8.9, '2h 35m', 15.99, 'hot', 'Time travel thriller.'), ('Midnight in Paris Noir', 'Thriller', 8.5, '2h 05m', 13.99, '', 'Detective story.')`);
    }
    console.log('✅ Database initialized');
  } catch (err) {
    console.error('❌ DB init error:', err.message);
  }
}
initDB();

// Health
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// Auth
app.post("/api/register", async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email and password required" });
  try {
    const exists = await pool.query("SELECT id FROM users WHERE email=$1", [email]);
    if (exists.rows.length > 0) return res.status(400).json({ message: "Email exists" });
    const result = await pool.query("INSERT INTO users (email, password, name) VALUES ($1, $2, $3) RETURNING id, email, name", [email, password, name || "Guest"]);
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ message: "Registration successful ✅", token, user });
  } catch (err) {
    res.status(500).json({ message: "Registration failed" });
  }
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email and password required" });
  try {
    const result = await pool.query("SELECT * FROM users WHERE email=$1 AND password=$2", [email, password]);
    if (!result.rows.length) return res.status(400).json({ message: "Invalid credentials" });
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ message: "Login successful ✅", token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (err) {
    res.status(500).json({ message: "Login failed" });
  }
});

app.get("/api/me", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query("SELECT id, email, name FROM users WHERE id=$1", [req.user.id]);
    if (!result.rows.length) return res.status(404).json({ message: "User not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Movies
app.get("/api/movies", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM movies ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    res.json([{ id: 1, name: "Oppenheimer", genre: "drama", rating: 9.0, duration: "3h 00m", price: 14.99, badge: "hot" }, { id: 2, name: "Stellar Drift", genre: "scifi", rating: 9.1, duration: "2h 28m", price: 14.99, badge: "hot" }, { id: 3, name: "Neon Requiem", genre: "action", rating: 8.3, duration: "2h 10m", price: 14.99, badge: "new" }]);
  }
});

app.get("/api/movies/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM movies WHERE id=$1", [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ message: "Movie not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Seats
app.get("/api/seats", async (req, res) => {
  const { movieId, showtime } = req.query;
  try {
    const result = await pool.query("SELECT seat_number, is_booked FROM seats WHERE movie_id=$1 AND showtime=$2 ORDER BY seat_number", [movieId || 1, showtime || "2:00 PM"]);
    const seats = Array(112).fill(false);
    result.rows.forEach(row => { seats[row.seat_number] = row.is_booked; });
    res.json(seats);
  } catch (err) {
    res.json(Array(112).fill(false));
  }
});

app.post("/api/select-seat", async (req, res) => {
  const { seatNumber, movieId, showtime } = req.body;
  try {
    const check = await pool.query("SELECT is_booked FROM seats WHERE seat_number=$1 AND movie_id=$2 AND showtime=$3", [seatNumber, movieId || 1, showtime || "2:00 PM"]);
    if (check.rows.length > 0 && check.rows[0].is_booked) return res.status(400).json({ message: "Seat booked" });
    await pool.query("INSERT INTO seats (seat_number, movie_id, showtime, is_booked) VALUES ($1, $2, $3, true) ON CONFLICT (seat_number, movie_id, showtime) DO UPDATE SET is_booked=true", [seatNumber, movieId || 1, showtime || "2:00 PM"]);
    res.json({ message: "Seat selected", seatNumber });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Bookings
// Bookings
const PDFDocument = require("pdfkit");

app.post("/api/book", authMiddleware, async (req, res) => {

  const { movieId, movie, seats, showtime, paymentId, email } = req.body;

  // ✅ validation
  if (!seats || !Array.isArray(seats) || seats.length === 0) {
    return res.status(400).json({ message: "No seats selected" });
  }

  try {

    // ✅ 1. INSERT BOOKING
    const result = await pool.query(
      `INSERT INTO bookings 
      (user_id, movie_id, movie_name, seats, showtime, payment_id) 
      VALUES ($1,$2,$3,$4,$5,$6) 
      RETURNING *`,
      [
        req.user?.id || 1,
        movieId || 1,
        movie || "Unknown Movie",
        seats.join(","),
        showtime || "2:00 PM",
        paymentId || "N/A"
      ]
    );

    const booking = result.rows[0];

    // ✅ 2. CREATE PDF
    const doc = new PDFDocument();
    const buffers = [];

    doc.on("data", (chunk) => buffers.push(chunk));

    doc.on("end", async () => {
      const pdfData = Buffer.concat(buffers);

      // ✅ 3. SEND EMAIL (SAFE)
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: email || process.env.EMAIL_USER,
          subject: "🎟️ Your Movie Ticket",
          html: `
            <h2>🎬 CineVault Booking Confirmed</h2>
            <p><b>Movie:</b> ${movie}</p>
            <p><b>Seats:</b> ${seats.join(", ")}</p>
            <p><b>Showtime:</b> ${showtime}</p>
            <p><b>Payment ID:</b> ${paymentId}</p>
          `,
          attachments: [
            {
              filename: "ticket.pdf",
              content: pdfData
            }
          ]
        });
      } catch (e) {
        console.log("⚠️ Email failed but booking saved:", e.message);
      }

      // ✅ 4. RESPONSE (ONLY ONCE)
      res.json({
        message: "Booking confirmed! 🎉",
        booking
      });
    });
	
    // ✅ 5. PDF CONTENT
    doc.fontSize(20).text("🎬 CineVault Ticket", { align: "center" });
    doc.moveDown();

    doc.fontSize(14).text(`Movie: ${movie}`);
    doc.text(`Seats: ${seats.join(", ")}`);
    doc.text(`Showtime: ${showtime}`);
    doc.text(`Payment ID: ${paymentId}`);
    doc.text(`Date: ${new Date().toLocaleString()}`);

    doc.end();

  } catch (err) {
    console.error("BOOKING ERROR:", err);
    res.status(500).json({ message: err.message });
  }
});

  
// Razorpay
app.post("/api/create-order", async (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: "Invalid amount" });
  }

  try {
    const order = await razorpay.orders.create({
      amount: amount, // ✅ FIXED
      currency: "INR",
      receipt: `rcpt_${Date.now()}`
    });

    res.json(order);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create order" });
  }
});
// Frontend
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Start
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║   🎬 CINEVAULT API RUNNING            ║
║   → http://localhost:${PORT}             ║
╚═══════════════════════════════════════╝
  `);
});

module.exports = app;