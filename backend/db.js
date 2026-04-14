const { Pool } = require("pg");

const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "movie_bookings",
  password: process.env.DB_PASSWORD || "lightyagami12345@",
  port: process.env.DB_PORT || 5432,
   ssl: { rejectUnauthorized: false}
});

// Test connection
pool.on('connect', () => {
  console.log('✅ Database connected successfully');
});

pool.on('error', (err) => {
  console.error('❌ Database connection error:', err);
});

module.exports = pool;
