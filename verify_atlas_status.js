const mongoose = require('mongoose');

// The URI we just configured
const ATLAS_URI = "mongodb+srv://hosteladmin:hms1234@cluster0.24i484r.mongodb.net/hms?retryWrites=true&w=majority";

async function verify() {
    console.log("Connecting to Atlas to verify writes...");
    try {
        await mongoose.connect(ATLAS_URI);
        console.log("✅ Connection Successful!");

        // 1. List Collections to confirm migration worked
        const collections = await mongoose.connection.db.listCollections().toArray();
        const names = collections.map(c => c.name);
        console.log("\nExisting Collections in Atlas:");
        console.log(names.join(", "));

        const required = ['users', 'students', 'logs', 'hostels'];
        const missing = required.filter(r => !names.includes(r));

        if (missing.length === 0) {
            console.log("✅ All core collections (users, students, logs, hostels) are present.");
        } else {
            console.warn("⚠️ MISSING COLLECTIONS:", missing);
        }

        // 2. Perform a Test Write
        const TestSchema = new mongoose.Schema({ message: String, timestamp: Date });
        const TestModel = mongoose.model('AtlasConnectivityTest', TestSchema);

        console.log("\nAttempting to write a test document...");
        const doc = await TestModel.create({ message: "Hello from Agent", timestamp: new Date() });
        console.log("✅ Document Saved! ID:", doc._id);

        // 3. Perform a Test Read
        const found = await TestModel.findById(doc._id);
        if (found) {
            console.log("✅ Document Read Back Successfully:", found.message);
        } else {
            console.error("❌ Failed to read back document.");
        }

        // 4. Clean up
        await TestModel.deleteOne({ _id: doc._id });
        console.log("✅ Test document deleted.");

        process.exit(0);

    } catch (e) {
        console.error("❌ ERROR:", e);
        process.exit(1);
    }
}

verify();
