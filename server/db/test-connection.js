import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL || 'postgres://user:password@localhost:5432/accountability';

const testConnection = async () => {
    try {
        console.log('🔍 Testing database connection...');
        console.log(`📍 Connection string: ${connectionString.replace(/:[^:]*@/, ':****@')}`);

        const sql = postgres(connectionString);

        const result = await sql`SELECT NOW()`;
        console.log('✅ Database connection successful!');
        console.log(`   Current DB time: ${result[0].now}`);

        // Check if tables exist
        const tableCheck = await sql`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public'
    `;

        console.log(`\n📊 Tables found: ${tableCheck.length}`);
        tableCheck.forEach(row => console.log(`   - ${row.table_name}`));

        if (tableCheck.length === 0) {
            console.log('\n⚠️  No tables found. Run migrations first:');
            console.log('   npm run migrate:push --workspace=server');
        } else {
            // Check users table
            const userCount = await sql`SELECT COUNT(*) as count FROM users`;
            console.log(`\n👥 Users in database: ${userCount[0].count}`);

            if (userCount[0].count === 0) {
                console.log('   No users found. Run seed:');
                console.log('   npm run seed --workspace=server');
            }
        }

        await sql.end();
    } catch (error) {
        console.error('❌ Database connection failed!');
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

testConnection();