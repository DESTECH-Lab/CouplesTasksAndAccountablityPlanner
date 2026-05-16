import express from 'express';
import cors from 'cors';
import db from './db/database.js';
import { authMiddleware } from './auth/middleware.js';
import authRoutes from './api/auth.js';
import tasksRoutes from './api/tasks.js';
import debtRoutes from './api/debt.js';
import dashboardRoutes from './api/dashboard.js';
import { startEndOfDayJob } from './cron/endOfDay.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Couple Accountability Planner API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/debt', debtRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Protected routes example
app.get('/api/protected', authMiddleware, (req, res) => {
    res.json({ message: 'Protected endpoint', user: req.user });
});

// Serve static files from client dist in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../client/dist')));

    // SPA fallback for production
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../client/dist/index.html'));
    });
}

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Start background job when server starts
if (process.env.NODE_ENV !== 'test') {
    startEndOfDayJob();

    app.listen(PORT, () => {
        console.log(`✅ Server running on port ${PORT}`);
    });
}

export default app;
