import db from '../db/database.js';
import { auditLogs } from '../db/schema.js';

/**
 * Log an action to the immutable audit log
 * @param {number} userId - User ID performing the action (nullable for system actions)
 * @param {string} action - Action name (e.g., "task_created", "debt_added")
 * @param {Object} details - JSON details object
 * @returns {Promise<void>}
 */
export const logAudit = async (userId, action, details = {}) => {
    try {
        await db.insert(auditLogs).values({
            userId: userId || null,
            action,
            details: JSON.stringify(details),
            timestamp: new Date(),
        });
    } catch (error) {
        console.error('Audit log failed:', error);
        // Don't throw - audit log failures should not block operations
    }
};

/**
 * Get audit logs for a specific user
 * @param {number} userId - User ID
 * @param {number} limit - Max results
 * @returns {Promise<Array>}
 */
export const getAuditLogs = async (userId, limit = 50) => {
    try {
        const logs = await db.select()
            .from(auditLogs)
            .where({ userId })
            .orderBy(auditLogs.timestamp, 'desc')
            .limit(limit);
        return logs;
    } catch (error) {
        console.error('Failed to fetch audit logs:', error);
        return [];
    }
};

export default {
    logAudit,
    getAuditLogs,
};