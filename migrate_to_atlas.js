const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// --- CONFIGURATION ---
const LOCAL_URI = "mongodb://127.0.0.1:27017/HMS";
// Constructed from user info: user=hosteladmin, pass=hms1234, cluster=cluster0.24i484r.mongodb.net
const ATLAS_URI = "mongodb+srv://hosteladmin:hms1234@cluster0.24i484r.mongodb.net/hms?retryWrites=true&w=majority";

const DATA_FILE = path.join(__dirname, 'migration_dump.json');

// --- SCHEMAS (Generic fallback to ensuring we capture everything) ---
// We'll try to just read raw collections if possible, but Mongoose implies schemas.
// For migration, using 'mongoose.connection.db' is easier to bypass strict schemas.

async function migrate() {
    console.log("🚀 Starting Migration Process...");

    // STEP 1: READ FROM LOCAL
    console.log(`\n1. Connecting to LOCAL DB: ${LOCAL_URI}`);
    const localConn = await mongoose.createConnection(LOCAL_URI).asPromise();
    console.log("   Connected.");

    const collections = await localConn.db.listCollections().toArray();
    const allData = {};

    for (const colInfo of collections) {
        const colName = colInfo.name;
        if (colName === 'system.indexes') continue; // Skip system collections

        console.log(`   Fetching collection: ${colName}`);
        const data = await localConn.db.collection(colName).find({}).toArray();
        allData[colName] = data;
        console.log(`     -> Found ${data.length} documents.`);
    }

    await localConn.close();
    console.log("   Local connection closed.");

    // Backup to file just in case
    fs.writeFileSync(DATA_FILE, JSON.stringify(allData, null, 2));
    console.log(`   Data backed up to ${DATA_FILE}`);


    // STEP 2: WRITE TO ATLAS
    console.log(`\n2. Connecting to ATLAS DB: ${ATLAS_URI}`);
    try {
        const atlasConn = await mongoose.createConnection(ATLAS_URI).asPromise();
        console.log("   Connected to Atlas.");

        for (const [colName, docs] of Object.entries(allData)) {
            if (docs.length === 0) continue;

            console.log(`   Migrating collection: ${colName} (${docs.length} docs)...`);

            // Get collection reference
            const col = atlasConn.db.collection(colName);

            // Optional: Clear existing data in Atlas to prevent duplicates?
            // For safety, let's deleteMany({}) first.
            await col.deleteMany({});

            // Insert
            await col.insertMany(docs);
            console.log(`     -> Successfully inserted ${docs.length} documents.`);
        }

        await atlasConn.close();
        console.log("\n✅ Migration Complete!");

    } catch (err) {
        console.error("\n❌ Atlas Connection/Migration Failed:", err);
        console.log("\nPOSSIBLE FIXES:");
        console.log("1. Go to MongoDB Atlas -> Network Access -> Add IP Address -> Allow Access from Anywhere (0.0.0.0/0)");
        console.log("2. Check if username 'hosteladmin' and password 'hms1234' are correct in Database Access.");
    }
}

migrate().catch(console.error);
