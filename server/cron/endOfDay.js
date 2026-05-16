import cron from 'node-cron';
import { eq, and, gt, lt, or, isNull } from 'drizzle-orm';
import db from '../db/database.js';
import { users, tasks, debts } from '../db/schema.js';
import { getUserLocalTime, getStartOfDay, getEndOfDay } from '../utils/time.js';
import { logAudit } from '../utils/audit.js';

export const processMissedTasks = async () => {
    try {
        const allUsers = await db.select().from(users);

        for (const user of allUsers) {
            const localTime = getUserLocalTime(user.timezoneOffset);
            if (localTime.getHours() < 23) {
                continue;
            }

            const startOfDay = getStartOfDay(user.timezoneOffset);
            const endOfDay = getEndOfDay(user.timezoneOffset);

            const missedTasks = await db
                .select()
                .from(tasks)
                .where(
                    and(
                        eq(tasks.userId, user.id),
                        or(
                            eq(tasks.status, 'declaration_approved'),
                            eq(tasks.status, 'completion_pending_review'),
                            eq(tasks.status, 'completion_rejected')
                        ),
                        gt(tasks.date, startOfDay),
                        lt(tasks.date, endOfDay)
                    )
                );

            for (const task of missedTasks) {
                await db.update(tasks).set({ status: 'missed', updatedAt: new Date() }).where(eq(tasks.id, task.id));

                await db.insert(debts).values({
                    userId: task.userId,
                    amount: '2.00',
                    reason: task.id,
                    addedAt: new Date(),
                });

                await logAudit(task.userId, 'task_missed', {
                    taskId: task.id,
                    localDate: localTime.toISOString(),
                    reason: 'end_of_day_missed',
                });

                await logAudit(task.userId, 'debt_added', {
                    taskId: task.id,
                    amount: '2.00',
                    reason: 'missed_task',
                });
            }
        }
    } catch (error) {
        console.error('Error processing missed tasks:', error);
    }
};

export const startEndOfDayJob = () => {
    if (process.env.NODE_ENV === 'test') {
        return;
    }

    cron.schedule('*/5 * * * *', async () => {
        console.log('⏰ Running end-of-day debt check');
        await processMissedTasks();
    });

    console.log('✅ End-of-day debt scheduler started (every 5 minutes)');
};
