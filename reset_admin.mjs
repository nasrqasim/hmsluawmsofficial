import mongoose from 'mongoose';
import User from '../models/User.js';

const MONGODB_URI = "mongodb://127.0.0.1:27017/HMS";

async function run() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log("Connected to DB");

        let admin = await User.findOne({ username: 'admin' });
        if (admin) {
            console.log("Resetting admin password to 'admin'");
            // We must set field and save to trigger pre-save hook
            admin.password = 'admin';
            admin.role = 'Admin';
            await admin.save();
            console.log("Password reset and role confirmed.");
        } else {
            console.log("Admin not found, creating...");
            admin = new User({
                username: 'admin',
                email: 'admin@hms.com',
                password: 'admin',
                role: 'Admin',
                assignedHostels: []
            });
            await admin.save();
            console.log("Created admin user.");
        }

        // Also fix verify_admin user if exists (from previous logs) to be Admin
        let verifyAdmin = await User.findOne({ username: 'verify_admin' });
        if (verifyAdmin) {
            verifyAdmin.role = 'Admin';
            await verifyAdmin.save();
        }

        process.exit(0);
    } catch (e) {
        console.error("Error:", e);
        process.exit(1);
    }
}

run();
