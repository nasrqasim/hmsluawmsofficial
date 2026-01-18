
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function testConnection() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        console.error("MONGODB_URI is not defined in .env.local");
        process.exit(1);
    }

    try {
        console.log("Connecting to:", uri);
        await mongoose.connect(uri);
        console.log("✅ Successfully connected to MongoDB Atlas via Mongoose");

        const db = mongoose.connection.db;

        // Check users collection
        const users = await db.collection("users").find({}).toArray();
        console.log("User records from Atlas (users collection):", JSON.stringify(users, null, 2));

        // Check if they mistakenly created an 'admins' collection
        const dbCollections = await db.listCollections().toArray();
        const collectionNames = dbCollections.map(c => c.name);
        console.log("Found collections:", collectionNames);

        if (collectionNames.includes('admins')) {
            const admins = await db.collection("admins").find({}).toArray();
            console.log("Admin records from Atlas (admins collection):", JSON.stringify(admins, null, 2));
        }

        await mongoose.disconnect();
    } catch (error) {
        console.error("❌ Error connecting to MongoDB:", error);
        process.exit(1);
    }
}

testConnection();
