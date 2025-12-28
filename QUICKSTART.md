# Quick Start Guide

Get the Nepali Diaspora Platform running in 5 minutes!

## Prerequisites

Make sure you have installed:
- Node.js (v16+)
- PostgreSQL (v12+)
- npm or yarn

## Quick Setup

### 1. Database Setup (2 minutes)

```bash
# Start PostgreSQL (if not running)
# macOS with Homebrew:
brew services start postgresql
# Linux:
sudo service postgresql start
# Windows: Start from Services

# Create database
psql -U postgres -c "CREATE DATABASE nepali_diaspora;"

# Run schema
psql -U postgres -d nepali_diaspora -f server/schema.sql

# Load sample data (optional but recommended)
psql -U postgres -d nepali_diaspora -f server/seed.sql
```

### 2. Backend Setup (1 minute)

```bash
cd server

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env and set your PostgreSQL password
# At minimum, update DB_PASSWORD=your_postgres_password

# Start server
npm run dev
```

You should see: `🚀 Server running on port 5000`

### 3. Frontend Setup (1 minute)

```bash
# Open new terminal
cd client

# Install dependencies
npm install

# Start development server
npm run dev
```

You should see: `Local: http://localhost:5173`

### 4. Access the Application

Open your browser and navigate to: **http://localhost:5173**

## First Steps

1. **Register an account**
   - Click "Join Us" or navigate to `/register`
   - Fill in your details
   - You'll be automatically logged in

2. **Explore the Forum**
   - Navigate to Forum section
   - Browse categories (if you ran seed.sql, you'll see 25+ categories)
   - Create your first thread!

3. **Test Features**
   - Create threads in different categories
   - Reply to discussions
   - Update your profile

## Common Issues

### "Database connection error"
- Check PostgreSQL is running: `psql -U postgres -l`
- Verify .env file has correct database credentials
- Make sure database `nepali_diaspora` exists

### "Port 5000 already in use"
- Change PORT in server/.env to another port (e.g., 5001)
- Update proxy in client/vite.config.js accordingly

### "Port 5173 already in use"
- Change port in client/vite.config.js
- Restart the client dev server

### Categories not showing up
- Run the seed data: `psql -U postgres -d nepali_diaspora -f server/seed.sql`
- Or create categories manually through the database

## Development Tips

### Run Both Servers at Once

From the root directory:
```bash
npm run install-all  # First time only
npm run dev          # Runs both backend and frontend
```

### Reset Database

```bash
# Drop and recreate database
psql -U postgres -c "DROP DATABASE nepali_diaspora;"
psql -U postgres -c "CREATE DATABASE nepali_diaspora;"
psql -U postgres -d nepali_diaspora -f server/schema.sql
psql -U postgres -d nepali_diaspora -f server/seed.sql
```

### View Database Data

```bash
psql -U postgres -d nepali_diaspora

# View all categories
SELECT name, slug, post_count FROM categories ORDER BY display_order;

# View all users
SELECT username, email, current_country FROM users;

# Exit
\q
```

## Next Steps

Once you have the platform running:

1. **Customize the design** - Edit `client/src/styles/main.css`
2. **Add features** - Start with Events or Marketplace controllers
3. **Deploy** - Follow the deployment guide in README.md
4. **Contribute** - Share your improvements with the community

## Need Help?

- Check the main [README.md](README.md) for detailed documentation
- Review the [database schema](server/schema.sql) for data structure
- Examine [API endpoints](server/routes/) for available functionality

---

Happy coding! 🇳🇵 ❤️
