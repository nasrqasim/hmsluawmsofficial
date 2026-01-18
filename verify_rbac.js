
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import Student from '@/models/Student';
import Hostel from '@/models/Hostel';

// Mock objects for request simulation (since we can't easily simulate NextRequest unless we use 'node-mocks-http' or similar, but we want integration test).
// Better: Use `fetch` against the running localhost server?
// Attempt 1: Fetch Validation (E2E)

async function runTests() {
    const BASE_URL = 'http://localhost:3000/api';
    console.log("🚀 Starting RBAC Verification on", BASE_URL);

    // 1. Login as Admin
    console.log("\n🔑 Login as Admin...");
    let res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin', password: 'password123' }) // Assuming seed_admin.js ran or user exists
    });
    // Fallback if admin password unknown, try 'Admin123!' or check DB
    if (res.status === 401) {
        res = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            body: JSON.stringify({ username: 'admin', password: 'Admin123!' })
        });
    }

    let data = await res.json();
    if (!data.success) {
        console.error("❌ Admin Login Failed:", data.message);
        return;
    }
    const adminToken = data.data.token;
    console.log("✅ Admin Login Success");

    // 2. Admin: Create Warden
    console.log("\n👤 Admin: Creating Warden 'WardenAli' for 'Armabel'...");
    const wardenName = `WardenAli_${Date.now()}`;
    res = await fetch(`${BASE_URL}/users`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
            username: wardenName,
            email: `${wardenName}@test.com`,
            password: 'password123',
            role: 'Warden',
            assignedHostels: ['Armabel Hostel']
        })
    });
    data = await res.json();
    if (data.success) {
        console.log("✅ Warden Created:", data.data.username);
    } else {
        console.error("❌ Failed to create Warden:", data.message);
    }

    // 3. Login as Warden
    console.log("\n🔑 Login as Warden...");
    res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        body: JSON.stringify({ username: wardenName, password: 'password123' })
    });
    data = await res.json();
    const wardenToken = data.data.token;
    const wardenId = data.data.user.id;
    console.log("✅ Warden Login Success");

    // 4. Warden: Try to Access Users (Should Fail)
    console.log("\n🚫 Warden: Accessing /api/users (Should Fail)...");
    res = await fetch(`${BASE_URL}/users`, {
        headers: { 'Authorization': `Bearer ${wardenToken}` }
    });
    if (res.status === 403) {
        console.log("✅ Warden correctly denied access to Users.");
    } else {
        console.error("❌ Warden accessed Users! Status:", res.status);
    }

    // 5. Warden: Add Student to Armabel (Should Succeed)
    console.log("\n🎓 Warden: Adding Student to Armabel...");
    const studentReg = `Reg_${Date.now()}`;
    res = await fetch(`${BASE_URL}/students`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${wardenToken}`
        },
        body: JSON.stringify({
            studentName: 'Test Student',
            registrationNumber: studentReg,
            assignedHostel: 'Armabel Hostel',
            roomNumber: 'A-01',
            challanNumber: `CH_${Date.now()}`
        })
    });
    data = await res.json();
    if (data.success) {
        console.log("✅ Student Added:", data.data.studentName);
    } else {
        console.error("❌ Failed to add student:", data.message);
    }

    // 6. Warden: Add Student to Other Hostel (Should Fail)
    console.log("\n🚫 Warden: Adding Student to 'Fatima Hostel' (Should Fail)...");
    res = await fetch(`${BASE_URL}/students`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${wardenToken}`
        },
        body: JSON.stringify({
            studentName: 'Bad Student',
            registrationNumber: `RegBad_${Date.now()}`,
            assignedHostel: 'Fatima Hostel',
            roomNumber: 'A-01',
            challanNumber: `CH_Bad_${Date.now()}`
        })
    });
    data = await res.json(); // Usually 403
    if (res.status === 403 || !data.success) {
        console.log("✅ Warden correctly denied adding to other hostel.");
    } else {
        console.error("❌ Warden allowed to add to other hostel!");
    }

    // 7. Security: Check Admin can see passwords (via API response inspect)
    console.log("\n👀 Admin: Checking password visibility...");
    res = await fetch(`${BASE_URL}/users`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
    });
    data = await res.json();
    const fetchedWarden = data.data.find(u => u.username === wardenName);
    if (fetchedWarden && fetchedWarden.plainPassword === 'password123') {
        console.log("✅ Admin can see plainPassword.");
    } else {
        console.error("❌ plainPassword missing or incorrect for Admin.");
    }

    console.log("\n✅ Verification Complete.");
}

runTests().catch(console.error);
