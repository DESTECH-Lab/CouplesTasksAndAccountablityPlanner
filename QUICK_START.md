# Quick Start Guide

Get the Couple Accountability Planner running in 5 minutes.

## Prerequisites
- Node.js v18+
- Docker & Docker Compose

## 1. Start PostgreSQL
```bash
cd Workspace
docker-compose up -d
```

Verify it's running:
```bash
docker-compose ps
# Should show 'postgres' container running
```

## 2. Install Dependencies
```bash
npm install
npm install --workspace=server
npm install --workspace=client
```

## 3. Set Up Database
```bash
# Create schema
npm run migrate:push --workspace=server

# Seed initial users
npm run seed --workspace=server
```

## 4. Test Database Connection
```bash
npm run db:test --workspace=server
```

Expected output:
```
✅ Database connection successful!
   Current DB time: ...
📊 Tables found: 5
   - users
   - tasks
   - approvals
   - debts
   - audit_logs
👥 Users in database: 2
```

## 5. Start Development Servers
```bash
npm run dev
```

This starts:
- **Frontend**: http://localhost:5173 (React app)
- **Backend**: http://localhost:3001 (API)

## 6. Test Login
In another terminal:
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"password123"}'
```

Expected response:
```json
{
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "username": "alice",
    "partnerId": 2,
    "timezoneOffset": -5
  }
}
```

## Default Users
| Username | Password | Timezone |
|----------|----------|----------|
| alice    | password123 | EST (-5) |
| bob      | password456 | EST (-5) |

## Common Issues

### Port Already in Use
```bash
# Find process on port 3001
lsof -i :3001
# Kill it
kill -9 <PID>
```

### Database Connection Failed
```bash
# Check if containers are running
docker-compose ps

# Restart
docker-compose down
docker-compose up -d
```

### Tables Don't Exist
```bash
npm run migrate:push --workspace=server
```

## Next Steps
- Check [README.md](./README.md) for architecture overview
- See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for detailed database guide
- Review the API routes in `server/api/` directory
- Start building frontend components in `client/src/components/`

---

Questions? Check the inline code documentation or refer to the development plan.