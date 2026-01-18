const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = 'mongodb://127.0.0.1:27017/HMS';

const userSchema = new mongoose.Schema({
    username: String, email: String, password: String, role: String, assignedHostels: [String]
}, { timestamps: true });
const User = mongoose.model('User', userSchema);

async function seedMissing() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected');

        const hash = await bcrypt.hash('Password123!', 10);

        // VC
        await User.findOneAndUpdate(
            { username: 'vc_user' },
            {
                username: 'vc_user',
                email: 'vc@hms.com',
                password: hash,
                role: 'VC',
                assignedHostels: []
            },
            { upsert: true, new: true }
        );
        console.log('✅ VC: vc_user / Password123!');

        // Pro-VC
        await User.findOneAndUpdate(
            { username: 'provc_user' },
            {
                username: 'provc_user',
                email: 'provc@hms.com',
                password: hash,
                role: 'Pro-VC',
                assignedHostels: []
            },
            { upsert: true, new: true }
        );
        console.log('✅ Pro-VC: provc_user / Password123!');

        // Director Student Affairs
        await User.findOneAndUpdate(
            { username: 'dsa_user' },
            {
                username: 'dsa_user',
                email: 'dsa@hms.com',
                password: hash,
                role: 'Director Student Affairs',
                assignedHostels: []
            },
            { upsert: true, new: true }
        );
        console.log('✅ DSA: dsa_user / Password123!');

    } catch (e) {
        console.error(e);
    } finally {
        await mongoose.disconnect();
    }
}
seedMissing();
