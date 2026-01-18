
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function testConnection() {
    const uri = process.env.MONGODB_URI;
    try {
        await mongoose.connect(uri);
        const db = mongoose.connection.db;
        const adminUsers = await db.collection("users").find({ role: "Admin" }).toArray();
        console.log(JSON.stringify(adminUsers, null, 2));
        await mongoose.disconnect();
    } catch (error) {
        console.error(error);
    }
}

testConnection();
