
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

async function fixAdminLogin() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        console.error("❌ MONGODB_URI not found in .env.local");
        return;
    }

    try {
        await mongoose.connect(uri);
        console.log("✅ Connected to MongoDB Atlas");

        const userSchema = new mongoose.Schema({
            username: { type: String, required: true, unique: true },
            email: { type: String, required: true, unique: true },
            password: { type: String, required: true },
            role: { type: String, required: true },
            plainPassword: { type: String },
            assignedHostels: [{ type: String }]
        }, { timestamps: true });

        const User = mongoose.models.User || mongoose.model('User', userSchema);

        // Credentials we want to ensure
        const adminCredentials = {
            username: "admin1",
            email: "admin1@example.com",
            password: "adminpassword",
            role: "Admin"
        };

        const hashedPassword = await bcrypt.hash(adminCredentials.password, 10);

        const filter = { username: adminCredentials.username };
        const update = {
            username: adminCredentials.username,
            email: adminCredentials.email,
            password: hashedPassword,
            role: adminCredentials.role,
            plainPassword: adminCredentials.password, // Store plain password as per requirement
            assignedHostels: []
        };

        const options = { upsert: true, new: true };

        const user = await User.findOneAndUpdate(filter, update, options);
        console.log("✅ Admin user 'admin1' ensured in 'users' collection:");
        console.log(`   Username: ${user.username}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Password: ${adminCredentials.password}`);
        console.log(`   Role: ${user.role}`);

        // Verify it works with bcrypt.compare
        const isMatch = await bcrypt.compare(adminCredentials.password, user.password);
        console.log(`✅ Verification: bcrypt.compare("${adminCredentials.password}", hash) = ${isMatch}`);

        await mongoose.disconnect();
        console.log("✅ Disconnected. Ready for login.");

    } catch (error) {
        console.error("❌ Error fixing admin login:", error);
    }
}

fixAdminLogin();
