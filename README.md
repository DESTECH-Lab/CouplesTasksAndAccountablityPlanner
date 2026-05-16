# Couple Accountability Planner

A private web app for two partners to enforce daily productivity through mutual accountability with automatic financial debt tracking.

## Project Structure

```
├── client/                # React + Vite frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── lib/           # Utilities (api, auth, etc.)
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── vite.config.ts
│   └── package.json
├── server/                # Node.js + Express backend
│   ├── api/               # API route handlers
│   ├── auth/              # Authentication logic
│   ├── db/                # Database schema & migrations
│   ├── utils/             # Utilities (time, audit, etc.)
│   ├── cron/              # Scheduled jobs
│   ├── index.js           # Server entry point
│   └── package.json
├── tests/                 # Test files
├── docker-compose.yml     # PostgreSQL container
├── .env                   # Environment variables (local dev)
├── .env.example           # Environment template
├── drizzle.config.js      # Drizzle ORM config
└── DATABASE_SETUP.md      # Database setup instructions
```

## Quick Start

### 1. Prerequisites
- Node.js v18+
- Docker & Docker Compose
- Git

### 2. Clone & Install
```bash
git clone <repo>
cd Couple's\ Accountability\ Planner/Workspace
npm install
npm install --workspace=client
npm install --workspace=server
```

### 3. Database Setup
See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for complete instructions.

Quick summary:
```bash
docker-compose up -d
npm run migrate:push --workspace=server
npm run seed --workspace=server
```

### 4. Start Development
```bash
npm run dev
```

This will start:
- **Frontend** (Vite): http://localhost:5173
- **Backend** (Express): http://localhost:3001

## Architecture

### Core Business Logic
- **Task Declaration**: Tasks created before 10 AM, pending partner approval
- **Task Completion**: Approved tasks marked complete, pending partner verification
- **End of Day (11 PM)**: Automatic $2 debt for missed tasks
- **Cross-Control**: Partners must approve tasks and debt (no self-approval)

### Tech Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Node.js, Express, tRPC (planned)
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: JWT
- **Scheduling**: node-cron

## Key Features
- ✅ Task management with categories
- ✅ Cross-partner approvals
- ✅ Automatic debt calculation
- ✅ Immutable audit logs
- ✅ Server-side time enforcement
- ✅ JWT authentication
- 🔜 Real-time updates (Socket.IO)
- 🔜 Weekly analytics
- 🔜 Debt history

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout

### Tasks
- `GET /api/tasks` - Get user's tasks for today
- `POST /api/tasks` - Create task (before 10 AM)
- `PUT /api/tasks/:id` - Edit task (before cutoff)
- `PATCH /api/tasks/:id/complete` - Mark task as completed
- `POST /api/tasks/:id/review` - Review task (partner only)

### Debt
- `GET /api/debt` - Get debt balance
- `PATCH /api/debt/clear/:userId` - Clear partner's debt (partner only)
- `GET /api/debt/history` - Get debt history

### Dashboard
- `GET /api/dashboard` - Get today's overview (both users)

## Development

### Running Tests
```bash
npm run test --workspace=server
```

### Database Migrations
```bash
npm run migrate --workspace=server
npm run migrate:push --workspace=server
```

### Seeding Dev Data
```bash
npm run seed --workspace=server
```

## Default Credentials (Dev)
- **alice** / password123
- **bob** / password456

## Security Notes
- All cutoffs enforced server-side
- Timezone manipulation prevented via stored offset
- All actions logged immutably
- Partner-only approvals enforced via middleware
- Passwords hashed with bcrypt

## Deployment
- Frontend: Vercel, Netlify, or any static host
- Backend: Heroku, Railway, or Docker-based platforms
- Database: AWS RDS, Railway, or managed PostgreSQL

## Support
For issues or questions, refer to the development plan or create an issue.

---

Built with ❤️ for accountability.