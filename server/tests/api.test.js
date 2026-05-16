import request from 'supertest';
import bcryptjs from 'bcryptjs';
import { eq, or } from 'drizzle-orm';
import app from '../index.js';
import db from '../db/database.js';
import { users, tasks, debts, approvals, auditLogs } from '../db/schema.js';

let alice;
let bob;
let aliceToken;
let bobToken;

const resetDatabase = async () => {
    await db.delete(approvals);
    await db.delete(debts);
    await db.delete(tasks);
    await db.delete(auditLogs);
    await db.delete(users);

    const alicePassword = await bcryptjs.hash('password123', 10);
    const bobPassword = await bcryptjs.hash('password456', 10);

    const insertedUsers = await db.insert(users).values([
        {
            username: 'alice',
            passwordHash: alicePassword,
            timezoneOffset: -5,
        },
        {
            username: 'bob',
            passwordHash: bobPassword,
            timezoneOffset: -5,
        },
    ]).returning();

    const [insertedAlice, insertedBob] = insertedUsers;

    await db.update(users).set({ partnerId: insertedBob.id }).where(eq(users.id, insertedAlice.id));
    await db.update(users).set({ partnerId: insertedAlice.id }).where(eq(users.id, insertedBob.id));

    const reloaded = await db.select().from(users).where(or(eq(users.id, insertedAlice.id), eq(users.id, insertedBob.id)));
    alice = reloaded.find((user) => user.username === 'alice');
    bob = reloaded.find((user) => user.username === 'bob');
};

describe('API integration tests', () => {
    beforeAll(async () => {
        await resetDatabase();
    });

    test('login returns valid token for alice and bob', async () => {
        const aliceRes = await request(app)
            .post('/api/auth/login')
            .send({ username: 'alice', password: 'password123' });

        expect(aliceRes.status).toBe(200);
        expect(aliceRes.body).toHaveProperty('token');
        expect(aliceRes.body.user.username).toBe('alice');
        aliceToken = aliceRes.body.token;

        const bobRes = await request(app)
            .post('/api/auth/login')
            .send({ username: 'bob', password: 'password456' });

        expect(bobRes.status).toBe(200);
        expect(bobRes.body).toHaveProperty('token');
        expect(bobRes.body.user.username).toBe('bob');
        bobToken = bobRes.body.token;
    });

    test('dashboard returns both users and task totals', async () => {
        const now = new Date();

        await db.insert(tasks).values([
            {
                userId: alice.id,
                date: now,
                category: 'Test task A',
                description: 'Alice task for dashboard',
                proofNotes: 'Proof A',
                status: 'declaration_pending',
            },
            {
                userId: bob.id,
                date: now,
                category: 'Test task B',
                description: 'Bob task for dashboard',
                proofNotes: 'Proof B',
                status: 'declaration_approved',
            },
        ]);

        const response = await request(app)
            .get('/api/dashboard')
            .set('Authorization', `Bearer ${aliceToken}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body.dashboard)).toBe(true);
        expect(response.body.dashboard.length).toBe(2);
        expect(response.body.dashboard.some((row) => row.user.username === 'alice')).toBe(true);
        expect(response.body.dashboard.some((row) => row.user.username === 'bob')).toBe(true);
    });

    test('partner can clear other user debt and cannot clear own debt', async () => {
        const [taskRow] = await db.insert(tasks).values({
            userId: alice.id,
            date: new Date(),
            category: 'Debt task',
            description: 'Create debt source',
            proofNotes: null,
            status: 'completion_approved',
        }).returning();

        await db.insert(debts).values({
            userId: bob.id,
            amount: '2.00',
            reason: taskRow.id,
        });

        const clearOwnResponse = await request(app)
            .patch(`/api/debt/clear/${alice.id}`)
            .set('Authorization', `Bearer ${aliceToken}`);

        expect(clearOwnResponse.status).toBe(403);

        const clearPartnerResponse = await request(app)
            .patch(`/api/debt/clear/${bob.id}`)
            .set('Authorization', `Bearer ${aliceToken}`);

        expect(clearPartnerResponse.status).toBe(200);
        expect(clearPartnerResponse.body).toHaveProperty('message', 'Debt cleared');

        const remainingDebt = await db.select().from(debts).where(eq(debts.userId, bob.id));
        expect(remainingDebt.every((debt) => debt.clearedAt !== null)).toBe(true);
    });
});
