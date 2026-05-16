import express from 'express';
import { eq, isNull, desc, or, and } from 'drizzle-orm';
import db from '../db/database.js';
import { debts, users } from '../db/schema.js';
import { authMiddleware, isPartner } from '../auth/middleware.js';
import { logAudit } from '../utils/audit.js';

const router = express.Router();
router.use(authMiddleware);

const getAuthorizedUserId = (req) => {
    const requestedUserId = req.query.userId ? parseInt(req.query.userId) : req.user.userId;
    if (requestedUserId !== req.user.userId && requestedUserId !== req.user.partnerId) {
        return null;
    }
    return requestedUserId;
};

/**
 * GET /api/debt
 * Get debt balance for current user or partner
 */
router.get('/', async (req, res) => {
    try {
        const userId = getAuthorizedUserId(req);
        if (!userId) {
            return res.status(403).json({ error: 'Forbidden' });
        }

        const userDebts = await db
            .select()
            .from(debts)
            .where(and(eq(debts.userId, userId), isNull(debts.clearedAt)));

        const balance = userDebts.reduce((sum, debt) => sum + parseFloat(debt.amount), 0);

        res.json({ userId, balance, outstandingDebts: userDebts.length });
    } catch (error) {
        console.error('Get debt error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * GET /api/debt/history
 * Get debt history for current user or partner
 */
router.get('/history', async (req, res) => {
    try {
        const userId = getAuthorizedUserId(req);
        if (!userId) {
            return res.status(403).json({ error: 'Forbidden' });
        }

        const history = await db
            .select()
            .from(debts)
            .where(eq(debts.userId, userId))
            .orderBy(debts.addedAt, 'desc');

        res.json({ userId, history });
    } catch (error) {
        console.error('Get debt history error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * PATCH /api/debt/clear/:userId
 * Clear outstanding debt for partner only
 */
router.patch('/clear/:userId', isPartner, async (req, res) => {
    try {
        const targetUserId = parseInt(req.params.userId);

        const unpaidDebts = await db
            .select()
            .from(debts)
            .where(and(eq(debts.userId, targetUserId), isNull(debts.clearedAt)));

        if (unpaidDebts.length === 0) {
            return res.status(400).json({ error: 'No outstanding debt to clear' });
        }

        await db
            .update(debts)
            .set({ clearedAt: new Date(), clearedBy: req.user.userId })
            .where(and(eq(debts.userId, targetUserId), isNull(debts.clearedAt)));

        await logAudit(req.user.userId, 'debt_cleared', {
            targetUserId,
            clearedAmount: unpaidDebts.reduce((sum, debt) => sum + parseFloat(debt.amount), 0),
            debtCount: unpaidDebts.length,
        });

        res.json({ message: 'Debt cleared', targetUserId });
    } catch (error) {
        console.error('Clear debt error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
