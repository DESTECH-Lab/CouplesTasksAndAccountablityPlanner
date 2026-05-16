import express from 'express';
import db from '../db/database.js';
import { users } from '../db/schema.js';
import { comparePassword, generateToken } from '../auth/authUtils.js';
import { logAudit } from '../utils/audit.js';
import { eq } from 'drizzle-orm';

const router = express.Router();

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token
 */
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password required' });
        }

        // Find user by username
        const userList = await db.select().from(users).where(eq(users.username, username));

        if (userList.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = userList[0];

        // Verify password
        const passwordMatch = await comparePassword(password, user.passwordHash);

        if (!passwordMatch) {
            await logAudit(user.id, 'failed_login', { username });
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate token
        const token = generateToken(user.id, user.partnerId);

        await logAudit(user.id, 'login', { username });

        res.json({
            token,
            user: {
                id: user.id,
                username: user.username,
                partnerId: user.partnerId,
                timezoneOffset: user.timezoneOffset,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * POST /api/auth/logout
 * Log user action (client clears token)
 */
router.post('/logout', (req, res) => {
    // Logout is mostly client-side (delete token)
    // But we can log it if user info is available
    res.json({ message: 'Logged out' });
});

export default router;