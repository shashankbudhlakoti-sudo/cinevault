# 🚀 QUICK START GUIDE

## Super Fast Setup (60 seconds)

```bash
# 1. Run setup script
./setup.sh

# 2. Start server
npm start

# 3. Open browser
# http://localhost:5000
```

**Login:** `demo@cinevault.com` / `demo123`

---

## Manual Setup (if setup.sh fails)

```bash
# 1. Install dependencies
npm install

# 2. Create database
psql -U postgres -c "CREATE DATABASE movie_bookings;"

# 3. Run schema
psql -U postgres -d movie_bookings -f schema.sql

# 4. Create .env file
cp .env.example .env
# Edit .env with your credentials

# 5. Start server
npm start
```

---

## 🧪 Test API

```bash
# Health check
curl http://localhost:5000/api/health

# Get movies
curl http://localhost:5000/api/movies

# Register user
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123","name":"Test"}'
```

---

## 🎬 Features Working

✅ User registration & login (JWT)
✅ Movie browsing with real data from DB
✅ Seat selection with live availability
✅ Booking system with payment
✅ QR code generation
✅ Email notifications
✅ Admin dashboard with stats
✅ Cinematic hero with audio

---

## 🐛 Common Issues

**Database Error:**
- Check PostgreSQL is running: `pg_isready`
- Verify password in `db.js` matches your postgres password

**Port 5000 In Use:**
- Kill process: `lsof -ti:5000 | xargs kill -9`
- Or change port in `.env`: `PORT=3000`

**npm install fails:**
- Clear cache: `npm cache clean --force`
- Delete node_modules: `rm -rf node_modules`
- Retry: `npm install`

---

## 📞 Support

Check the full `README.md` for detailed documentation.

Happy coding! 🎬