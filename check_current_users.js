const mongoose = require('mongoose');

const MONGO_URI = 'mongodb://127.0.0.1:27017/HMS';

const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    role: String,
    assignedHostels: [String]
}, { strict: false }); // strict: false to see all fields even if schema differs

const User = mongoose.model('User', userSchema);

async function checkUsers() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB');

        const users = await User.find({});
        console.log('Found', users.length, 'users:');
        users.forEach(u => {
            console.log(`- Username: ${u.username}, Role: ${u.role}, Email: ${u.email}`);
        });

    } catch (e) {
        console.error(e);
    } finally {
        await mongoose.disconnect();
    }
}

checkUsers();
