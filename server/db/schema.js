import { pgTable, serial, text, integer, timestamp, decimal } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    username: text('username').notNull(),
    passwordHash: text('password_hash').notNull(),
    timezoneOffset: integer('timezone_offset').notNull(),
    partnerId: integer('partner_id').references(() => users.id),
});

export const tasks = pgTable('tasks', {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id).notNull(),
    date: timestamp('date').notNull(),
    category: text('category').notNull(),
    description: text('description').notNull(),
    proofNotes: text('proof_notes'),
    status: text('status').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
});

export const approvals = pgTable('approvals', {
    id: serial('id').primaryKey(),
    taskId: integer('task_id').references(() => tasks.id).notNull(),
    approverId: integer('approver_id').references(() => users.id).notNull(),
    action: text('action').notNull(),
    type: text('type').notNull(),
    timestamp: timestamp('timestamp').defaultNow(),
});

export const debts = pgTable('debts', {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id).notNull(),
    amount: decimal('amount', { precision: 10, scale: 2 }).notNull().default('2.00'),
    reason: integer('reason').references(() => tasks.id),
    addedAt: timestamp('added_at').defaultNow(),
    clearedAt: timestamp('cleared_at'),
    clearedBy: integer('cleared_by').references(() => users.id),
});

export const auditLogs = pgTable('audit_logs', {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id),
    action: text('action').notNull(),
    details: text('details'),
    timestamp: timestamp('timestamp').defaultNow(),
});