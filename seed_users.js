const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = 'mongodb://127.0.0.1:27017/HMS';

const userSchema = new mongoose.Schema({
    username: String, email: String, password: String, role: String, assignedHostels: [String]
}, { timestamps: true });
const User = mongoose.model('User', userSchema);

async function seed() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected');

        const hash = await bcrypt.hash('Admin123!', 10);
        const hashVis = await bcrypt.hash('Visitor123!', 10);
        const hashWarden = await bcrypt.hash('Warden123!', 10);

        // Admin
        await User.findOneAndUpdate(
            { username: 'admin' },
            {
                username: 'admin',
                email: 'admin@hms.com',
                password: hash,
                role: 'admin',
                assignedHostels: []
            },
            { upsert: true, new: true }
        );
        console.log('✅ Admin: admin / Admin123!');

        // Visitor
        await User.findOneAndUpdate(
            { username: 'visitor' },
            {
                username: 'visitor',
                email: 'visitor@hms.com',
                password: hashVis,
                role: 'Visitor',
                assignedHostels: []
            },
            { upsert: true, new: true }
        );
        console.log('✅ Visitor: visitor / Visitor123!');

        // Warden
        await User.findOneAndUpdate(
            { username: 'ali' },
            {
                username: 'ali',
                email: 'ali@hms.com',
                password: hashWarden,
                role: 'warden',
                assignedHostels: ['Armabel Hostel']
            },
            { upsert: true, new: true }
        );
        console.log('✅ Warden: ali / Warden123! (Assign: Armabel Hostel)');

    } catch (e) {
        console.error(e);
    } finally {
        await mongoose.disconnect();
    }
}
seed();
