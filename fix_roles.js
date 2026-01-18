const mongoose = require('mongoose');

const MONGO_URI = 'mongodb://127.0.0.1:27017/HMS';

const userSchema = new mongoose.Schema({
    username: String, role: String
}, { strict: false });
const User = mongoose.model('User', userSchema);

async function fixRoles() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected');

        // Fix Warden
        const warden = await User.updateMany({ role: 'warden' }, { $set: { role: 'Warden' } });
        console.log(`Updated ${warden.modifiedCount} users from 'warden' to 'Warden'`);

        // Fix Admin
        const admin = await User.updateMany({ role: 'admin' }, { $set: { role: 'Admin' } });
        console.log(`Updated ${admin.modifiedCount} users from 'admin' to 'Admin'`);

    } catch (e) {
        console.error(e);
    } finally {
        await mongoose.disconnect();
    }
}
fixRoles();
