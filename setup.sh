#!/bin/bash

# ════════════════════════════════════════
# CINEVAULT - AUTOMATED SETUP SCRIPT
# ════════════════════════════════════════

echo "
╔═══════════════════════════════════════╗
║   🎬 CINEVAULT SETUP WIZARD           ║
║   Premium Movie Ticketing System      ║
╚═══════════════════════════════════════╝
"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# ── STEP 1: Check Prerequisites ──
echo -e "${BLUE}[1/5] Checking prerequisites...${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js not found!${NC}"
    echo "Install from: https://nodejs.org"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node -v)${NC}"

# Check npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}✗ npm not found!${NC}"
    exit 1
fi
echo -e "${GREEN}✓ npm $(npm -v)${NC}"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo -e "${RED}✗ PostgreSQL not found!${NC}"
    echo "Install from: https://www.postgresql.org/download/"
    exit 1
fi
echo -e "${GREEN}✓ PostgreSQL $(psql --version | awk '{print $3}')${NC}"

# ── STEP 2: Install Dependencies ──
echo -e "\n${BLUE}[2/5] Installing Node.js dependencies...${NC}"
npm install
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Dependencies installed${NC}"
else
    echo -e "${RED}✗ Failed to install dependencies${NC}"
    exit 1
fi

# ── STEP 3: Database Setup ──
echo -e "\n${BLUE}[3/5] Setting up database...${NC}"

# Check if database exists
DB_EXISTS=$(psql -U postgres -lqt | cut -d \| -f 1 | grep -w movie_bookings)

if [ -z "$DB_EXISTS" ]; then
    echo "Creating database 'movie_bookings'..."
    psql -U postgres -c "CREATE DATABASE movie_bookings;"
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ Database created${NC}"
    else
        echo -e "${RED}✗ Failed to create database${NC}"
        echo "Try manually: psql -U postgres -c \"CREATE DATABASE movie_bookings;\""
        exit 1
    fi
else
    echo -e "${YELLOW}! Database 'movie_bookings' already exists${NC}"
fi

# Run schema
echo "Initializing database schema..."
psql -U postgres -d movie_bookings -f schema.sql > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Schema initialized${NC}"
    echo -e "${GREEN}✓ Sample data inserted${NC}"
else
    echo -e "${RED}✗ Failed to initialize schema${NC}"
    echo "Try manually: psql -U postgres -d movie_bookings -f schema.sql"
    exit 1
fi

# ── STEP 4: Environment Setup ──
echo -e "\n${BLUE}[4/5] Configuring environment...${NC}"

if [ ! -f .env ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
    echo -e "${GREEN}✓ .env file created${NC}"
    echo -e "${YELLOW}! Please edit .env with your credentials${NC}"
else
    echo -e "${YELLOW}! .env file already exists${NC}"
fi

# ── STEP 5: Verify Setup ──
echo -e "\n${BLUE}[5/5] Verifying setup...${NC}"

# Test database connection
node -e "
const pool = require('./db');
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  }
  console.log('✅ Database connection successful');
  pool.end();
});
" 2>&1 | grep -E "✅|❌"

# ── FINAL MESSAGE ──
echo "
╔═══════════════════════════════════════╗
║   ✅ SETUP COMPLETE!                  ║
╚═══════════════════════════════════════╝

📋 Next Steps:

1. Configure your credentials in .env:
   ${YELLOW}nano .env${NC}

2. Start the server:
   ${GREEN}npm start${NC}

3. Open your browser:
   ${BLUE}http://localhost:5000${NC}

4. Login with demo account:
   Email: ${YELLOW}demo@cinevault.com${NC}
   Password: ${YELLOW}demo123${NC}

📚 Documentation: README.md

🎬 Enjoy CineVault!
"

exit 0