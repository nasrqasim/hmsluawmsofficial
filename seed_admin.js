const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = 'mongodb://127.0.0.1:27017/HMS';

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'warden', 'user'], default: 'user' },
    assignedHostels: [{ type: String }],
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);

async function seedAdmin() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB (LOCAL)');

        const adminUsername = 'admin';
        const adminPassword = 'Admin123!';
        const hashedPassword = await bcrypt.hash(adminPassword, 10);

        const filter = { username: adminUsername };
        const update = {
            username: adminUsername,
            email: 'admin@hms.com',
            password: hashedPassword,
            role: 'admin'
        };
        const options = { upsert: true, new: true, setDefaultsOnInsert: true };

        const user = await User.findOneAndUpdate(filter, update, options);
        console.log('✅ Admin user seeded successfully:', user.username);

    } catch (error) {
        console.error('❌ Error seeding admin:', error);
    } finally {
        await mongoose.disconnect();
        console.log('✅ Disconnected');
        process.exit(0);
    }
}

seedAdmin();
