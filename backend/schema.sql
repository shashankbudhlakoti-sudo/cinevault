-- ════════════════════════════════════════
-- CINEVAULT DATABASE SCHEMA
-- ════════════════════════════════════════

-- Drop existing tables (CAREFUL: This deletes all data!)
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS seats CASCADE;
DROP TABLE IF EXISTS movies CASCADE;
DROP TABLE IF EXISTS cinemas CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ════════════════════════════════════════
-- 1. USERS TABLE
-- ════════════════════════════════════════
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,  -- In production, store hashed passwords
  name VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ════════════════════════════════════════
-- 2. MOVIES TABLE
-- ════════════════════════════════════════
CREATE TABLE movies (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  genre VARCHAR(100),
  rating DECIMAL(3,1),
  duration VARCHAR(50),
  price DECIMAL(10,2),
  badge VARCHAR(50),
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ════════════════════════════════════════
-- 3. CINEMAS TABLE
-- ════════════════════════════════════════
CREATE TABLE cinemas (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(500),
  screens INTEGER,
  amenities TEXT[],
  icon VARCHAR(10),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ════════════════════════════════════════
-- 4. SEATS TABLE
-- ════════════════════════════════════════
CREATE TABLE seats (
  id SERIAL PRIMARY KEY,
  seat_number INTEGER NOT NULL,
  movie_id INTEGER REFERENCES movies(id) ON DELETE CASCADE,
  showtime VARCHAR(50) DEFAULT '2:00 PM',
  is_booked BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(seat_number, movie_id, showtime)
);

-- ════════════════════════════════════════
-- 5. BOOKINGS TABLE
-- ════════════════════════════════════════
CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  movie_id INTEGER REFERENCES movies(id) ON DELETE SET NULL,
  movie_name VARCHAR(255),
  seats TEXT,  -- Comma-separated seat numbers
  showtime VARCHAR(50) DEFAULT '2:00 PM',
  booked_at TIMESTAMP DEFAULT NOW()
);

-- ════════════════════════════════════════
-- 6. PAYMENTS TABLE
-- ════════════════════════════════════════
CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  payment_id VARCHAR(255),
  order_id VARCHAR(255),
  paid_at TIMESTAMP DEFAULT NOW()
);

-- ════════════════════════════════════════
-- INSERT SAMPLE DATA
-- ════════════════════════════════════════

-- Sample Users
INSERT INTO users (email, password, name) VALUES
  ('demo@cinevault.com', 'demo123', 'Demo User'),
  ('admin@cinevault.com', 'admin123', 'Admin User');

-- Sample Movies
INSERT INTO movies (name, genre, rating, duration, price, badge, description) VALUES
  ('Oppenheimer', 'Drama', 9.0, '3h 00m', 14.99, 'hot', 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II.'),
  ('Stellar Drift', 'Sci-Fi', 9.1, '2h 28m', 14.99, 'hot', 'A breathtaking space odyssey that follows humanity''s first mission beyond our solar system.'),
  ('Neon Requiem', 'Action', 8.3, '2h 10m', 14.99, 'new', 'In a dystopian cyberpunk future, a lone hacker must take down a corrupt megacorporation.'),
  ('The Last Symphony', 'Drama', 8.7, '2h 15m', 12.99, 'new', 'A maestro''s final performance becomes a journey through memory, music, and mortality.'),
  ('Quantum Paradox', 'Sci-Fi', 8.9, '2h 35m', 15.99, 'hot', 'When time travel becomes reality, one scientist must prevent a catastrophic paradox.'),
  ('Midnight in Paris Noir', 'Thriller', 8.5, '2h 05m', 13.99, '', 'A detective story set in 1940s Paris with a modern twist.');

-- Sample Cinemas
INSERT INTO cinemas (name, address, screens, amenities, icon) VALUES
  ('CineVault Grand', '101 Lumière Blvd, Downtown', 14, ARRAY['IMAX', 'Dolby Atmos', '4DX', 'VIP Lounge'], '🏛️'),
  ('CineVault Midtown', '55 Reel Street, Midtown', 10, ARRAY['Dolby Atmos', 'VIP Pods', 'Gourmet Dining'], '🏙️'),
  ('CineVault Lakeside', '23 Harbor View Dr', 8, ARRAY['IMAX', 'Rooftop Lounge'], '🌊');

-- Create indexes for better performance
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_movie ON bookings(movie_id);
CREATE INDEX idx_seats_movie ON seats(movie_id, showtime);
CREATE INDEX idx_payments_booking ON payments(booking_id);

-- ════════════════════════════════════════
-- VERIFICATION QUERIES
-- ════════════════════════════════════════
-- Run these to verify setup:
-- SELECT * FROM users;
-- SELECT * FROM movies;
-- SELECT * FROM cinemas;
-- SELECT COUNT(*) FROM bookings;

COMMIT;