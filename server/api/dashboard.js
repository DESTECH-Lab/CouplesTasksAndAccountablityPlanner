import express from 'express';
import { eq, or, gt, lt, and, isNull } from 'drizzle-orm';
import db from '../db/database.js';
import { users, tasks, debts } from '../db/schema.js';
import { authMiddleware } from '../auth/middleware.js';
import { getStartOfDay, getEndOfDay } from '../utils/time.js';

const router = express.Router();
router.use(authMiddleware);

const collectStats = (taskList) => {
    const counts = {
        declaration_pending: 0,
        declaration_approved: 0,
        declaration_rejected: 0,
        completion_pending_review: 0,
        completion_approved: 0,
        completion_rejected: 0,
        missed: 0,
    };

    taskList.forEach((task) => {
        counts[task.status] = (counts[task.status] || 0) + 1;
    });

    return counts;
};

router.get('/', async (req, res) => {
    try {
        const { userId, partnerId } = req.user;

        const userList = await db
            .select()
            .from(users)
            .where(or(eq(users.id, userId), eq(users.id, partnerId)));

        if (userList.length < 1) {
            return res.status(404).json({ error: 'User not found' });
        }

        const dashboard = [];

        for (const user of userList) {
            const startOfDay = getStartOfDay(user.timezoneOffset);
            const endOfDay = getEndOfDay(user.timezoneOffset);

            const taskList = await db
                .select()
                .from(tasks)
                .where(
                    and(
                        eq(tasks.userId, user.id),
                        gt(tasks.date, startOfDay),
                        lt(tasks.date, endOfDay)
                    )
                );

            const debtRows = await db
                .select()
                .from(debts)
                .where(and(eq(debts.userId, user.id), isNull(debts.clearedAt)));

            const balance = debtRows.reduce((sum, debt) => sum + parseFloat(debt.amount), 0);

            dashboard.push({
                user: {
                    id: user.id,
                    username: user.username,
                    timezoneOffset: user.timezoneOffset,
                },
                tasks: taskList,
                counts: collectStats(taskList),
                outstandingDebt: balance,
            });
        }

        res.json({ dashboard });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
