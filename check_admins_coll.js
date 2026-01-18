
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local' });

async function checkAdminsCollection() {
    const uri = process.env.MONGODB_URI;
    try {
        await mongoose.connect(uri);
        const db = mongoose.connection.db;
        const adminDocs = await db.collection("admins").find({}).toArray();
        console.log("Docs in 'admins' collection:");
        console.log(JSON.stringify(adminDocs, null, 2));
        await mongoose.disconnect();
    } catch (error) {
        console.error(error);
    }
}

checkAdminsCollection();
