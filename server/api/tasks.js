import express from 'express';
import { eq, and, or, gt, lt } from 'drizzle-orm';
import db from '../db/database.js';
import { tasks, users, approvals } from '../db/schema.js';
import { authMiddleware, isPartner } from '../auth/middleware.js';
import { logAudit } from '../utils/audit.js';
import { isBeforeCutoff, getStartOfDay, getEndOfDay } from '../utils/time.js';

const router = express.Router();

// All task routes require authentication
router.use(authMiddleware);

/**
 * GET /api/tasks
 * Get user's tasks for today
 */
router.get('/', async (req, res) => {
    try {
        const { userId } = req.user;

        // Get user to get timezone
        const userList = await db.select().from(users).where(eq(users.id, userId));
        if (userList.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = userList[0];
        const startOfDay = getStartOfDay(user.timezoneOffset);
        const endOfDay = getEndOfDay(user.timezoneOffset);

        // Get tasks for today
        const userTasks = await db
            .select()
            .from(tasks)
            .where(
                and(
                    eq(tasks.userId, userId),
                    gt(tasks.date, startOfDay),
                    lt(tasks.date, endOfDay)
                )
            );

        res.json({ tasks: userTasks });
    } catch (error) {
        console.error('Get tasks error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * POST /api/tasks
 * Create a new task (must be before 10 AM)
 */
router.post('/', async (req, res) => {
    try {
        const { userId } = req.user;
        const { category, description, proofNotes } = req.body;

        // Validate input
        if (!category || !description) {
            return res.status(400).json({ error: 'Category and description required' });
        }

        // Check task limit (max 7 per day)
        const userList = await db.select().from(users).where(eq(users.id, userId));
        if (userList.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = userList[0];

        // Enforce 10 AM cutoff
        if (!isBeforeCutoff(user.timezoneOffset, 10, 0)) {
            return res.status(400).json({
                error: 'Task declaration cutoff is 10:00 AM. Cannot create tasks after this time.'
            });
        }

        // Count tasks for today
        const startOfDay = getStartOfDay(user.timezoneOffset);
        const endOfDay = getEndOfDay(user.timezoneOffset);

        const todayTasks = await db
            .select()
            .from(tasks)
            .where(
                and(
                    eq(tasks.userId, userId),
                    gt(tasks.date, startOfDay),
                    lt(tasks.date, endOfDay)
                )
            );

        if (todayTasks.length >= 7) {
            return res.status(400).json({ error: 'Maximum 7 tasks per day' });
        }

        // Create task
        const newTasks = await db.insert(tasks).values({
            userId,
            date: new Date(),
            category,
            description,
            proofNotes: proofNotes || null,
            status: 'declaration_pending',
        }).returning();

        await logAudit(userId, 'task_created', {
            taskId: newTasks[0].id,
            category,
            description,
        });

        res.status(201).json({ task: newTasks[0] });
    } catch (error) {
        console.error('Create task error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * PUT /api/tasks/:id
 * Edit a task (only if in draft or before 10 AM)
 */
router.put('/:id', async (req, res) => {
    try {
        const { userId } = req.user;
        const taskId = parseInt(req.params.id);
        const { category, description, proofNotes } = req.body;

        // Get task
        const taskList = await db
            .select()
            .from(tasks)
            .where(eq(tasks.id, taskId));

        if (taskList.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        const task = taskList[0];

        // Verify ownership
        if (task.userId !== userId) {
            return res.status(403).json({ error: 'Cannot edit other user\'s task' });
        }

        // Verify task is editable
        if (task.status !== 'draft' && task.status !== 'declaration_pending') {
            return res.status(400).json({ error: 'Task cannot be edited in current state' });
        }

        // Check cutoff
        const userList = await db.select().from(users).where(eq(users.id, userId));
        const user = userList[0];

        if (!isBeforeCutoff(user.timezoneOffset, 10, 0)) {
            return res.status(400).json({ error: 'Cannot edit tasks after 10:00 AM' });
        }

        // Update task
        await db
            .update(tasks)
            .set({
                category: category || task.category,
                description: description || task.description,
                proofNotes: proofNotes !== undefined ? proofNotes : task.proofNotes,
                updatedAt: new Date(),
            })
            .where(eq(tasks.id, taskId));

        await logAudit(userId, 'task_updated', { taskId, category, description });

        const updated = await db.select().from(tasks).where(eq(tasks.id, taskId));
        res.json({ task: updated[0] });
    } catch (error) {
        console.error('Update task error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * PATCH /api/tasks/:id/complete
 * Mark an approved task as completed and send it for partner review
 */
router.patch('/:id/complete', async (req, res) => {
    try {
        const { userId } = req.user;
        const taskId = parseInt(req.params.id);

        const taskList = await db
            .select()
            .from(tasks)
            .where(eq(tasks.id, taskId));

        if (taskList.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        const task = taskList[0];

        if (task.userId !== userId) {
            return res.status(403).json({ error: 'Cannot complete another user\'s task' });
        }

        if (task.status !== 'declaration_approved' && task.status !== 'completion_rejected') {
            return res.status(400).json({ error: 'Task must be declaration approved or previously rejected completion' });
        }

        await db
            .update(tasks)
            .set({ status: 'completion_pending_review', updatedAt: new Date() })
            .where(eq(tasks.id, taskId));

        await logAudit(userId, 'task_completion_requested', { taskId });

        const updated = await db.select().from(tasks).where(eq(tasks.id, taskId));
        res.json({ task: updated[0] });
    } catch (error) {
        console.error('Complete task error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

/**
 * POST /api/tasks/:id/review
 * Review a declaration or completion request (partner only)
 */
router.post('/:id/review', async (req, res) => {
    try {
        const reviewerId = req.user.userId;
        const taskId = parseInt(req.params.id);
        const { type, action } = req.body;

        if (!['declaration', 'completion'].includes(type)) {
            return res.status(400).json({ error: 'Invalid review type' });
        }

        if (!['approve', 'reject'].includes(action)) {
            return res.status(400).json({ error: 'Invalid review action' });
        }

        const taskList = await db.select().from(tasks).where(eq(tasks.id, taskId));
        if (taskList.length === 0) {
            return res.status(404).json({ error: 'Task not found' });
        }

        const task = taskList[0];

        if (task.userId === reviewerId) {
            return res.status(403).json({ error: 'Cannot review your own task' });
        }

        const userList = await db.select().from(users).where(eq(users.id, task.userId));
        if (userList.length === 0) {
            return res.status(404).json({ error: 'Task owner not found' });
        }

        const owner = userList[0];
        if (owner.partnerId !== reviewerId) {
            return res.status(403).json({ error: 'Only the partner can review this task' });
        }

        let updatedStatus;
        if (type === 'declaration') {
            if (task.status !== 'declaration_pending') {
                return res.status(400).json({ error: 'Task is not pending declaration review' });
            }
            updatedStatus = action === 'approve' ? 'declaration_approved' : 'declaration_rejected';
        } else {
            if (task.status !== 'completion_pending_review') {
                return res.status(400).json({ error: 'Task is not pending completion review' });
            }
            updatedStatus = action === 'approve' ? 'completion_approved' : 'completion_rejected';
        }

        await db
            .update(tasks)
            .set({ status: updatedStatus, updatedAt: new Date() })
            .where(eq(tasks.id, taskId));

        await db.insert(approvals).values({
            taskId,
            approverId: reviewerId,
            action,
            type,
        });

        await logAudit(reviewerId, 'task_reviewed', {
            taskId,
            type,
            action,
            resultingStatus: updatedStatus,
        });

        const updated = await db.select().from(tasks).where(eq(tasks.id, taskId));
        res.json({ task: updated[0] });
    } catch (error) {
        console.error('Review task error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;