import mongoose from 'mongoose';
import User from '../models/User.js';
// Note: In Node ESM, we must include the extension .js if relative import, 
// BUT Next.js usually doesn't require it. 
// However, since we are running this with 'node', we might hit resolution issues 
// if the source files use imports without extensions or specific alias imports like '@/lib/db'.
// Mongoose and db connection usually rely on process.env.

// To avoid import headaches with alias '@/', I will define connection manually here.

const MONGODB_URI = "mongodb://127.0.0.1:27017/HMS";

async function run() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log("Connected to DB");

        const users = await User.find({});
        console.log("\n--- EXISTING USERS ---");
        users.forEach(u => {
            console.log(`User: ${u.username}, Role: '${u.role}', ID: ${u._id}`);
        });
        console.log("----------------------\n");

        // Check for an 'admin' user
        let admin = await User.findOne({ username: 'admin' });
        if (!admin) {
            console.log("No 'admin' user found. Creating one...");
            // Password hashing is handled by pre-save hook in User.js 
            // BUT we need to make sure User.js is imported correctly. 
            // User.js uses default export.

            admin = new User({
                username: 'admin',
                email: 'admin@hms.com',
                password: 'admin', // Hook will hash it? We'll see.
                role: 'Admin',
                assignedHostels: []
            });
            await admin.save();
            console.log("Created admin/admin user.");
        } else {
            console.log("Found 'admin' user.");
            if (admin.role !== 'Admin') {
                console.log(`Fixing admin role from '${admin.role}' to 'Admin'`);
                admin.role = 'Admin';
                await admin.save();
            }
        }

        console.log("Done.");
        process.exit(0);

    } catch (e) {
        console.error("Error:", e);
        process.exit(1);
    }
}

run();
