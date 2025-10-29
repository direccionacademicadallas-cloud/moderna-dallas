# Database Setup Guide

This guide explains how to set up the PostgreSQL database for the Instituto de Belleza exam management system.

## Prerequisites

1. **PostgreSQL** installed and running
2. **Node.js** and **npm** installed
3. Database created (e.g., `instituto_belleza`)

## Environment Configuration

1. Copy the environment example file:
   ```bash
   cp .env.example .env
   ```

2. Update the `.env` file with your database credentials:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/instituto_belleza?schema=public"
   ```

## Database Setup Steps

### Option 1: Automatic Setup (Recommended)
Run the setup script that handles everything:
```bash
node scripts/setup-database.js
```

### Option 2: Manual Setup
If you prefer to run each step manually:

1. **Generate Prisma Client**:
   ```bash
   npm run db:generate
   ```

2. **Create/Update Database Schema**:
   ```bash
   npm run db:push
   ```
   
   Or create a migration:
   ```bash
   npm run db:migrate
   ```

3. **Seed Initial Data**:
   ```bash
   npm run db:seed
   ```

## Database Schema

The database includes the following tables:

### Users (`users`)
- Stores user information with Google OAuth integration
- Access levels: 1 (Teacher), 2 (Supervisor), 3 (Director)

### Beauty Areas (`beauty_areas`)
- 8 predefined areas: Tratamientos Capilares, Maquillaje, Peinados, Manicura, Barbería, Corte Dama, Permanentes, Colorimetría
- Configurable areas for future expansion

### User Area Assignments (`user_area_assignments`)
- Links level 2 users (supervisors) to specific beauty areas

### Exams (`exams`)
- Student exam records with status tracking
- Links to beauty areas and creators

### Exam Questions (`exam_questions`)
- Individual questions within exams
- Supports theoretical and practical question types
- Scoring system with assigned points

## Verification

After setup, verify the database is working:

1. **Check connection**:
   ```bash
   npm run dev
   ```
   Look for "✅ Database connection successful" in the logs.

2. **Open Prisma Studio** (optional):
   ```bash
   npm run db:studio
   ```
   This opens a web interface to view your data at `http://localhost:5555`

## Troubleshooting

### Connection Issues
- Verify PostgreSQL is running
- Check database credentials in `.env`
- Ensure the database exists

### Migration Issues
- If migrations fail, try `npm run db:push` instead
- For development, you can reset with `npx prisma migrate reset`

### Seed Issues
- Ensure the database schema is created first
- Check that all required tables exist

## Development Commands

```bash
# Generate Prisma client after schema changes
npm run db:generate

# Push schema changes to database (development)
npm run db:push

# Create and run migrations (production)
npm run db:migrate

# Seed database with initial data
npm run db:seed

# Open Prisma Studio
npm run db:studio

# Reset database (development only)
npx prisma migrate reset
```