import { fileURLToPath } from 'url';

// Simple script to test the Admin API flow against the running server
// Usage: node scripts/verify_admin_api.mjs

const BASE_URL = "http://localhost:3000/api";

async function run() {
    console.log("1. Logging in as admin...");
    try {
        const loginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'admin', password: 'admin' }) // Using known default from debug script
        });

        const loginData = await loginRes.json();

        if (!loginData.success) {
            console.error("Login failed:", loginData);
            return;
        }

        console.log("Login success! Token obtained.");
        const token = loginData.data.token;
        console.log("Token:", token.substring(0, 20) + "...");

        console.log("\n2. Fetching Users (GET /api/users)...");
        const usersRes = await fetch(`${BASE_URL}/users`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        const usersData = await usersRes.json();
        if (usersData.success) {
            console.log(`Success! Found ${usersData.data.length} users.`);
            console.log("First user role:", usersData.data[0].role);
        } else {
            console.error("GET Users Failed:", usersData);
        }

        console.log("\n3. Adding a new user (POST /api/users)...");
        const newUsername = 'test_warden_' + Date.now();
        const addRes = await fetch(`${BASE_URL}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                username: newUsername,
                email: `${newUsername}@test.com`,
                password: 'password123',
                role: 'Warden',
                assignedHostels: ['Armabel']
            })
        });

        const addData = await addRes.json();
        if (addData.success) {
            console.log("POST User Success:", addData.data.username);

            // Cleanup
            console.log("Cleaning up...");
            await fetch(`${BASE_URL}/users?id=${addData.data._id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log("Cleanup done.");
        } else {
            console.error("POST User Failed:", addData);
        }

    } catch (e) {
        console.error("Error executing script:", e);
    }
}

run();
