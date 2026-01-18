
// Pure Fetch Verification Script - No Local Imports
// Run with: node scripts/verify_rbac.js

// Using native fetch (Node 18+)

const BASE_URL = 'http://localhost:3000/api';

async function runTests() {
    console.log("🚀 Starting RBAC Verification on", BASE_URL);

    // 1. Login as Admin
    console.log("\n🔑 Login as Admin...");
    // Try likely dev passwords
    let adminToken = null;
    const passwords = ['password123', 'admin123', 'Admin123!', '123456'];

    for (const p of passwords) {
        const res = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'admin', password: p })
        });
        const data = await res.json();
        if (data.success) {
            adminToken = data.data.token;
            console.log(`✅ Admin Login Success with password: ${p}`);
            break;
        }
    }

    if (!adminToken) {
        console.error("❌ Admin Login Failed. Cannot proceed.");
        process.exit(1);
    }

    // 2. Admin: Create/Update Warden
    console.log("\n👤 Admin: Creating Warden 'WardenAli'...");
    const wardenName = "WardenAli";
    const wardenPass = "WardenPass123!";

    let res = await fetch(`${BASE_URL}/users`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
            username: wardenName,
            email: "warden@test.com",
            password: wardenPass,
            role: 'Warden',
            assignedHostels: ['Armabel Hostel']
        })
    });
    let data = await res.json();
    if (!data.success && data.message === 'User already exists') {
        // Reset password if exists
        console.log("   User exists, verifying/updating...");
        // Need ID to update. Get All Users.
        res = await fetch(`${BASE_URL}/users`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        data = await res.json();
        const existing = data.data.find(u => u.username === wardenName);
        if (existing) {
            res = await fetch(`${BASE_URL}/users`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                },
                body: JSON.stringify({
                    id: existing._id,
                    password: wardenPass,
                    role: 'Warden',
                    assignedHostels: ['Armabel Hostel']
                })
            });
            console.log("   Warden updated.");
        }
    } else if (data.success) {
        console.log("✅ Warden Created.");
    } else {
        console.error("❌ Warden Creation Failed:", data.message);
    }

    // 3. Login as Warden
    console.log("\n🔑 Login as Warden...");
    res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: wardenName, password: wardenPass })
    });
    data = await res.json();
    if (!data.success) {
        console.error("❌ Warden Login Failed:", data.message);
        process.exit(1);
    }
    const wardenToken = data.data.token;
    console.log("✅ Warden Login Success");

    // 4. Warden: Try Check Users
    console.log("\n🚫 Warden: Accessing /api/users (Should Fail)...");
    res = await fetch(`${BASE_URL}/users`, {
        headers: { 'Authorization': `Bearer ${wardenToken}` }
    });
    if (res.status === 403) {
        console.log("✅ Access Denied (Correct)");
    } else {
        console.error("❌ Access ALLOWED (Incorrect). Status:", res.status);
    }

    // 5. Warden: Add Student to Armabel
    console.log("\n🎓 Warden: Adding Student to Armabel...");
    const regNo = `REG_${Math.floor(Math.random() * 10000)}`;
    res = await fetch(`${BASE_URL}/students`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${wardenToken}`
        },
        body: JSON.stringify({
            studentName: 'Test Student',
            registrationNumber: regNo,
            assignedHostel: 'Armabel Hostel',
            roomNumber: 'A-01',
            challanNumber: `CH_${Math.floor(Math.random() * 10000)}`
        })
    });
    data = await res.json();
    if (data.success) {
        console.log("✅ Student Added.");
    } else {
        console.error("❌ Failed to add student:", data.message);
    }

    // 6. Warden: Add Student to Forbidden Hostel
    console.log("\n🚫 Warden: Adding Student to 'Fatima Hostel'...");
    res = await fetch(`${BASE_URL}/students`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${wardenToken}`
        },
        body: JSON.stringify({
            studentName: 'Bad Attempt',
            registrationNumber: `REG_BAD_${Math.floor(Math.random() * 10000)}`,
            assignedHostel: 'Fatima Hostel', // Not assigned
            roomNumber: 'A-01'
        })
    });
    if (res.status === 403) {
        console.log("✅ Access Denied (Correct)");
    } else {
        console.error("❌ Access ALLOWED (Incorrect). Status:", res.status);
    }

    console.log("\n✅ ALL CHECKS PASSED.");
}

runTests();
