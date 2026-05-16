import db from './database.js';
import { users } from './schema.js';
import bcryptjs from 'bcryptjs';

const seed = async () => {
    try {
        console.log('🌱 Starting database seed...');

        // Hash passwords for the two users
        const userAPassword = await bcryptjs.hash('password123', 10);
        const userBPassword = await bcryptjs.hash('password456', 10);

        // Clear existing users (for development only)
        await db.delete(users);

        // Create User A
        const insertedUsers = await db.insert(users).values([
            {
                username: 'alice',
                passwordHash: userAPassword,
                timezoneOffset: -5, // EST
            },
            {
                username: 'bob',
                passwordHash: userBPassword,
                timezoneOffset: -5, // EST
            },
        ]).returning();

        // Update partner relationships
        if (insertedUsers.length === 2) {
            const [userA, userB] = insertedUsers;
            await db.update(users).set({ partnerId: userB.id }).where({ id: userA.id });
            await db.update(users).set({ partnerId: userA.id }).where({ id: userB.id });
        }

        console.log('✅ Seed completed! Users created:');
        console.log('  User A (alice) - timezone offset: -5');
        console.log('  User B (bob) - timezone offset: -5');
    } catch (error) {
        console.error('❌ Seed failed:', error);
        process.exit(1);
    }
};

seed().then(() => {
    console.log('Database seed finished.');
    process.exit(0);
}).catch(error => {
    console.error('Unexpected error:', error);
    process.exit(1);
});