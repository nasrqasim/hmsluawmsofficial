const mongoose = require('mongoose');

// Atlas URI
const ATLAS_URI = "mongodb+srv://hosteladmin:hms1234@cluster0.24i484r.mongodb.net/hms?retryWrites=true&w=majority";

async function checkData() {
    console.log("🔍 Checking Atlas Data Integrity...\n");

    try {
        await mongoose.connect(ATLAS_URI);
        const db = mongoose.connection.db;

        // 1. Get Counts
        const collections = ['users', 'students', 'hostels', 'rooms', 'logs', 'challans'];

        console.log("--- Collection Counts ---");
        for (const name of collections) {
            const count = await db.collection(name).countDocuments();
            console.log(`${name.padEnd(10)}: ${count} documents`);
        }

        // 2. Check for key "Previous" Data
        console.log("\n--- Sample Data Verification ---");

        // Check Users
        const users = await db.collection('users').find({}).toArray();
        console.log(`✅ Users Found (${users.length}):`, users.map(u => u.username).join(', '));
        const admin = users.find(u => u.role === 'Admin');
        if (admin) {
            console.log(`✅ Sample Admin: ${admin.username} (Email: ${admin.email})`);
        } else {
            console.warn("⚠️ No Admin user found!");
        }

        // Check Hostels
        const hostel = await db.collection('hostels').findOne({});
        if (hostel) {
            console.log(`✅ Hostel Found: ${hostel.name} (Capacity: ${hostel.capacity})`);
        } else {
            console.warn("⚠️ No Hostels found!");
        }

        // Check Students
        const student = await db.collection('students').findOne({});
        if (student) {
            console.log(`✅ Student Found: ${student.studentName} (Reg: ${student.registrationNumber})`);
        } else {
            console.log("ℹ️ No Students found (This might be expected if local DB was empty of students)");
        }

        console.log("\nDone. The data above was read directly from your MongoDB Atlas cloud database.");
        process.exit(0);

    } catch (e) {
        console.error("Error:", e);
        process.exit(1);
    }
}

checkData();
