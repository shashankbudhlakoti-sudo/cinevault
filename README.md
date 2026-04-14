# 🎬 CineVault — Premium Movie Ticketing System

## Complete Production-Ready Setup

### ⚡ Quick Start (3 Steps)

```bash
# 1. Install Dependencies
npm install

# 2. Setup Database
psql -U postgres
CREATE DATABASE movie_bookings;
\q
psql -U postgres -d movie_bookings -f schema.sql

# 3. Start Server
npm start
```

Then open: **http://localhost:5000**

---

## 📋 Prerequisites

- **Node.js** 14+ (https://nodejs.org)
- **PostgreSQL** 12+ (https://www.postgresql.org/download/)
- **Gmail Account** (for email notifications)
- **Razorpay Account** (for payments) - Optional

---

## 🔧 Detailed Setup

### 1. Database Configuration

Your database is already configured in `db.js`:

```javascript
database: "movie_bookings"
user: "postgres" 
password: "lightyagami12345@"
```

**Run the schema:**

```bash
psql -U postgres -d movie_bookings -f schema.sql
```

This creates all tables and inserts sample data:
- 2 demo users
- 6 movies
- 3 cinemas

### 2. Environment Variables (Optional)

Create `.env` file:

```env
# Database
DB_USER=postgres
DB_HOST=localhost
DB_NAME=movie_bookings
DB_PASSWORD=lightyagami12345@
DB_PORT=5432

# Server
PORT=5000

# Razorpay (Get from: https://dashboard.razorpay.com)
RAZORPAY_KEY_ID=your_key_id_here
RAZORPAY_KEY_SECRET=your_key_secret_here

# Email (Gmail App Password: https://myaccount.google.com/apppasswords)
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password_here
```

### 3. Install Dependencies

```bash
npm install
```

Installs:
- express (API server)
- pg (PostgreSQL client)
- jsonwebtoken (Auth)
- razorpay (Payments)
- nodemailer (Emails)
- qrcode (Ticket QR codes)
- cors (Cross-origin requests)

### 4. Start the Server

```bash
# Production mode
npm start

# Development mode (auto-restart on changes)
npm run dev
```

Server runs on: **http://localhost:5000**

---

## 🎯 Features Implemented

### ✅ Backend API

**Authentication:**
- `POST /api/register` - Create new user account
- `POST /api/login` - User login with JWT token
- `GET /api/me` - Get current user profile

**Movies:**
- `GET /api/movies` - List all movies
- `GET /api/movies/:id` - Get single movie details

**Seats:**
- `GET /api/seats?movieId=1&showtime=2:00PM` - Get seat availability
- `POST /api/select-seat` - Mark seat as booked

**Bookings:**
- `POST /api/verify-payment` - Complete booking with payment
- `POST /api/book` - Simple booking (testing)
- `GET /api/my-bookings` - User's booking history
- `GET /api/qr/:bookingId` - Get ticket QR code

**Admin:**
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/bookings` - All bookings
- `GET /api/admin/movies` - Manage movies
- `POST /api/admin/movies` - Add new movie
- `DELETE /api/admin/movies/:id` - Remove movie

**Other:**
- `GET /api/cinemas` - List all cinema locations
- `GET /api/health` - API health check

### ✅ Frontend Features

**Cinematic Hero:**
- Rotating movie showcase with 8-second intervals
- Procedural background animations (space, city, battlefield)
- Dynamic Web Audio API soundscapes
- Genre-specific visual effects
- Progress bar and manual switcher controls

**Authentication:**
- JWT-based login/register system
- Persistent auth with localStorage
- Protected booking routes

**Movie Browsing:**
- Grid layout with movie cards
- Genre filters and ratings
- Real-time data from backend

**Seat Selection:**
- Interactive 8-row, 14-seat-per-row layout
- VIP/Standard seat types
- Real-time availability check
- Visual feedback on selection

**Booking Flow:**
- Select movie → Choose seats → Payment → Confirmation
- Razorpay payment integration
- QR code generation for tickets
- Email confirmation with booking details

**User Dashboard:**
- View booking history
- Download QR codes
- See upcoming shows

---

## 🧪 Testing

**Demo Accounts:**

```
Email: demo@cinevault.com
Password: demo123

Email: admin@cinevault.com
Password: admin123
```

**Test Booking Flow:**

1. Click "Sign In" → Use demo credentials
2. Browse movies → Click "Book Now"
3. Select seats → Click "Continue to Payment"
4. Complete booking (demo payment)
5. Receive QR code and email

---

## 📁 Project Structure

```
cinevault/
├── server.js           # Main Express server
├── db.js               # PostgreSQL connection
├── schema.sql          # Database schema
├── package.json        # Dependencies
├── .env                # Environment variables (create this)
└── public/
    └── index.html      # Complete frontend SPA
```

---

## 🚀 API Examples

**Register New User:**

```bash
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"pass123","name":"Test User"}'
```

**Login:**

```bash
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@cinevault.com","password":"demo123"}'
```

**Get Movies:**

```bash
curl http://localhost:5000/api/movies
```

**Create Booking (requires auth token):**

```bash
curl -X POST http://localhost:5000/api/book \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "userId":1,
    "movieId":1,
    "movie":"Oppenheimer",
    "seats":["A1","A2"],
    "showtime":"2:00 PM"
  }'
```

---

## 🎨 Frontend Features

### Cinematic Background Engine

**5 Scene Types:**
1. **Space** - Stellar Drift (nebula, stars, lens flares)
2. **City** - Neon Requiem (rain, neon lights, cyberpunk)
3. **Battlefield** - War scenes (smoke, particles, chaos)
4. **Desert** - Oppenheimer (heat shimmer, sand particles)
5. **Ocean** - Mystery scenes (waves, underwater particles)

**Audio Profiles:**
- Intense (action scenes) - Fast pulse, high tension
- Dark (thrillers) - Low drones, ambient noise
- Horror - Sub-bass hits, eerie strings
- Epic (sci-fi) - Deep sustained tones
- Calm (drama) - Gentle ambient sounds

### Interaction

- Click **sound toggle** (top right) to enable/disable audio
- Click **switcher dots** (bottom center) to change movies
- **Auto-rotation** every 8 seconds with progress bar

---

## 🔐 Security Notes

⚠️ **For Production:**

1. **Hash Passwords:**
   ```bash
   npm install bcrypt
   ```
   Then use `bcrypt.hash()` and `bcrypt.compare()`

2. **Use HTTPS:** Deploy behind reverse proxy (nginx)

3. **Verify Razorpay Signatures:**
   ```javascript
   const crypto = require('crypto');
   const sign = order_id + "|" + payment_id;
   const expectedSign = crypto
     .createHmac('sha256', razorpay_secret)
     .update(sign)
     .digest('hex');
   ```

4. **Rate Limiting:**
   ```bash
   npm install express-rate-limit
   ```

5. **Input Validation:**
   ```bash
   npm install joi
   ```

---

## 🐛 Troubleshooting

**Database Connection Failed:**
```bash
# Check PostgreSQL is running
pg_isready

# Check credentials
psql -U postgres -d movie_bookings
```

**Port 5000 Already in Use:**
```bash
# Find and kill process
lsof -ti:5000 | xargs kill -9

# Or use different port
PORT=3000 npm start
```

**Email Not Sending:**
1. Enable "Less secure app access" OR
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use App Password in `.env`

**Frontend Not Loading:**
- Ensure `public/index.html` exists
- Check server logs for errors
- Try clearing browser cache

---

## 📊 Database Schema

**Users** → Authentication
**Movies** → Movie catalog
**Cinemas** → Theater locations
**Seats** → Seat availability per movie/showtime
**Bookings** → User bookings
**Payments** → Payment records

All tables have foreign keys and indexes for performance.

---

## 🌐 Deployment

### Heroku

```bash
# Install Heroku CLI
npm install -g heroku

# Login and create app
heroku login
heroku create cinevault-app

# Add PostgreSQL
heroku addons:create heroku-postgresql:hobby-dev

# Deploy
git push heroku main

# Setup database
heroku pg:psql < schema.sql
```

### Vercel / Railway / Render

1. Connect GitHub repo
2. Add PostgreSQL database
3. Set environment variables
4. Deploy

---

## 📝 License

MIT License - Free to use and modify

---

## 🎬 You're Ready to Go!

```bash
npm start
```

Visit: **http://localhost:5000**

Login with: `demo@cinevault.com` / `demo123`

Enjoy your premium cinema booking experience! 🍿