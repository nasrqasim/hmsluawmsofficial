
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { join } = require('path');

// Load env
dotenv.config({ path: join(__dirname, '../.env.local') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/HMS';

async function verify() {
    console.log('--- STARTING VERIFICATION ---');
    console.log(`Target DB: ${MONGODB_URI}`);

    try {
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Check Collections
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('Collections:', collections.map(c => c.name));

        const hostelCount = await mongoose.connection.db.collection('hostels').countDocuments();
        const studentCount = await mongoose.connection.db.collection('students').countDocuments();
        const roomCount = await mongoose.connection.db.collection('rooms').countDocuments();
        const challanCount = await mongoose.connection.db.collection('challans').countDocuments();

        console.log(`counts: Hostels=${hostelCount}, Students=${studentCount}, Rooms=${roomCount}, Challans=${challanCount}`);

        // Check Hostels Data
        const hostels = await mongoose.connection.db.collection('hostels').find().toArray();
        if (hostels.length > 0) {
            console.log('Sample Hostel:', JSON.stringify(hostels[0], null, 2));
        } else {
            console.log('No hostels found in DB');
        }

        // Check API Health via fetch
        try {
            console.log('Fetching /api/dashboard...');
            const res = await fetch('http://localhost:3000/api/dashboard');
            const text = await res.text();
            console.log('Dashboard Status:', res.status);
            console.log('Dashboard Body:', text.substring(0, 500));

            console.log('Fetching /api/hostels/public...');
            const res2 = await fetch('http://localhost:3000/api/hostels/public');
            const text2 = await res2.text();
            console.log('Hostels Public Status:', res2.status);
            console.log('Hostels Public Body:', text2.substring(0, 500));

            // Get a hostel name to test details
            const hostelsData = JSON.parse(text2).data;
            if (hostelsData && hostelsData.length > 0) {
                const testHostel = hostelsData[0].name;
                console.log(`Testing Details for: ${testHostel}`);
                const res3 = await fetch(`http://localhost:3000/api/hostels/${encodeURIComponent(testHostel)}/rooms`);
                console.log('Hostel Details Status:', res3.status);
                const text3 = await res3.text();
                console.log('Hostel Details Body:', text3.substring(0, 500));
            }

        } catch (e) {
            console.error('❌ API Fetch Failed:', e.message);
        }

    } catch (err) {
        console.error('❌ DB Connection Failed:', err);
    } finally {
        await mongoose.disconnect();
        console.log('--- END VERIFICATION ---');
    }
}

verify();
