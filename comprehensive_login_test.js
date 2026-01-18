const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

async function comprehensiveLoginTest() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        console.error("❌ MONGODB_URI not found in .env.local");
        return;
    }

    try {
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("🔍 COMPREHENSIVE LOGIN AUDIT");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

        await mongoose.connect(uri);
        console.log("✅ Connected to MongoDB Atlas\n");

        const db = mongoose.connection.db;

        // 1. Check all collections
        console.log("1️⃣ DATABASE COLLECTIONS:");
        const collections = await db.listCollections().toArray();
        console.log("   Found collections:", collections.map(c => c.name).join(', '));
        console.log("");

        // 2. Check users collection
        console.log("2️⃣ USERS COLLECTION ANALYSIS:");
        const users = await db.collection("users").find({}).toArray();
        console.log(`   Total users: ${users.length}`);

        users.forEach((user, idx) => {
            console.log(`\n   User ${idx + 1}:`);
            console.log(`   - _id: ${user._id}`);
            console.log(`   - username: ${user.username}`);
            console.log(`   - email: ${user.email}`);
            console.log(`   - role: ${user.role}`);
            console.log(`   - password hash: ${user.password ? user.password.substring(0, 20) + '...' : 'MISSING'}`);
            console.log(`   - plainPassword: ${user.plainPassword || 'NOT SET'}`);
        });
        console.log("");

        // 3. Test password verification for each user
        console.log("3️⃣ PASSWORD VERIFICATION TEST:");

        const testCredentials = [
            { username: 'admin1', password: 'adminpassword' },
            { username: 'admin1', password: 'Admin@321!3#23@#' },
            { email: 'admin1@example.com', password: 'adminpassword' },
            { email: 'admin@gmail.com', password: 'Admin@321!3#23@#' },
            { username: 'verify_admin', password: 'Admin123!' }
        ];

        for (const cred of testCredentials) {
            const query = cred.email ? { email: cred.email } : { username: cred.username };
            const user = await db.collection("users").findOne(query);

            if (!user) {
                console.log(`   ❌ User not found: ${JSON.stringify(query)}`);
                continue;
            }

            const match = await bcrypt.compare(cred.password, user.password);
            console.log(`   ${match ? '✅' : '❌'} ${cred.username || cred.email} / ${cred.password} => ${match ? 'MATCH' : 'NO MATCH'}`);
        }
        console.log("");

        // 4. Simulate the exact login API logic
        console.log("4️⃣ SIMULATING API LOGIN LOGIC:");

        const loginAttempt = {
            username: 'admin1',
            email: undefined,
            password: 'adminpassword'
        };

        console.log(`   Attempting login with: username="${loginAttempt.username}", password="${loginAttempt.password}"`);

        let user = null;
        if (loginAttempt.email) {
            user = await db.collection("users").findOne({ email: loginAttempt.email });
            console.log(`   Searched by email: ${loginAttempt.email}`);
        } else if (loginAttempt.username) {
            user = await db.collection("users").findOne({ username: loginAttempt.username });
            console.log(`   Searched by username: ${loginAttempt.username}`);
        }

        if (!user) {
            console.log(`   ❌ User not found`);
        } else {
            console.log(`   ✅ User found: ${user.username} (${user.role})`);
            const ok = await bcrypt.compare(loginAttempt.password, user.password);
            console.log(`   Password check: ${ok ? '✅ VALID' : '❌ INVALID'}`);

            if (ok) {
                console.log(`   ✅✅✅ LOGIN WOULD SUCCEED ✅✅✅`);
            } else {
                console.log(`   ❌❌❌ LOGIN WOULD FAIL ❌❌❌`);
            }
        }
        console.log("");

        // 5. Check environment variables
        console.log("5️⃣ ENVIRONMENT VARIABLES:");
        console.log(`   MONGODB_URI: ${process.env.MONGODB_URI ? '✅ SET' : '❌ NOT SET'}`);
        console.log(`   JWT_SECRET: ${process.env.JWT_SECRET ? '✅ SET' : '❌ NOT SET'}`);
        console.log("");

        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("✅ AUDIT COMPLETE");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

        await mongoose.disconnect();
    } catch (error) {
        console.error("❌ Error during audit:", error);
    }
}

comprehensiveLoginTest();
