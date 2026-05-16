# Database Setup Guide

Follow these steps to initialize the Couple Accountability Planner database:

## Prerequisites
- Docker and Docker Compose installed
- Node.js v18+ installed

## Step 1: Start PostgreSQL
```bash
docker-compose up -d
```

## Step 2: Create Environment File
```bash
cp .env.example .env
```

Edit `.env` and set your database credentials (or use defaults if using Docker).

## Step 3: Install Dependencies
```bash
npm install
npm install --workspace=server
npm install --workspace=client
```

## Step 4: Generate Database Schema
```bash
npm run migrate --workspace=server
```

## Step 5: Push Schema to Database
```bash
npm run migrate:push --workspace=server
```

## Step 6: Seed Initial Users
```bash
npm run seed --workspace=server
```

This creates two default users:
- **alice** / password123 (timezone offset: -5)
- **bob** / password456 (timezone offset: -5)

## Verification
Run a quick check to ensure the database is set up correctly:
```bash
npm run dev --workspace=server
# The server should start on port 3001
```

Visit `http://localhost:3001/health` to verify the API is running.

## Troubleshooting

### Connection Refused
Ensure PostgreSQL container is running:
```bash
docker ps | grep postgres
```

### "table does not exist"
Run the migration again:
```bash
npm run migrate:push --workspace=server
```

### Reset Everything (Dev Only)
To reset the database and reseed:
```bash
docker-compose down -v
docker-compose up -d
npm run migrate:push --workspace=server
npm run seed --workspace=server
```