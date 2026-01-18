const http = require('http');

function request(options, body) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) {
                    resolve({ success: false, message: 'Parse Error: ' + data });
                }
            });
        });
        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

async function verify() {
    console.log('--- Verifying Fixes ---');

    // 1. Login as Admin
    console.log('1. Logging in as Admin...');
    const loginRes = await request({
        hostname: 'localhost', port: 3000, path: '/api/auth/login', method: 'POST',
        headers: { 'Content-Type': 'application/json' }
    }, { username: 'admin', password: 'Admin123!' });

    if (!loginRes.success) {
        console.error('❌ Admin Login Failed:', loginRes.message);
        return;
    }
    const token = loginRes.data.token;
    console.log('✅ Admin Login Success');

    // 2. Add New User (Test Access Denied Fix)
    console.log('2. Adding New User (Test Access Denied)...');
    const newUserRes = await request({
        hostname: 'localhost', port: 3000, path: '/api/users', method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
    }, {
        username: 'test_fix_user',
        email: 'test_fix@hms.com',
        password: 'Password123!',
        role: 'Visitor'
    });

    if (newUserRes.success) {
        console.log('✅ Add User Success');
    } else {
        if (newUserRes.message === 'User already exists') {
            console.log('⚠️ User already exists (OK)');
        } else {
            console.error('❌ Add User Failed:', newUserRes.message);
        }
    }

    // 3. Add Student with Custom Challan (Test Challan Fix)
    console.log('3. Adding Student with Custom Challan...');
    const challanNum = 'MANUAL-CH-' + Date.now();
    const newStudentRes = await request({
        hostname: 'localhost', port: 3000, path: '/api/students', method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
    }, {
        studentName: 'Challan Test Student',
        fatherName: 'Test Father',
        registrationNumber: 'REG-' + Date.now(),
        challanNumber: challanNum, // THIS IS THE KEY TEST
        degree: 'BS',
        department: 'Computer Science',
        semester: 1,
        district: 'Test',
        assignedHostel: 'Armabel Hostel', // Ensure this exists or backend handles it
        roomNumber: 'A-01',
        hostelFee: 'pending'
    });

    if (newStudentRes.success) {
        console.log('✅ Add Student Success');
        if (newStudentRes.data.challanNumber === challanNum) {
            console.log('✅ Challan Number Matches:', newStudentRes.data.challanNumber);
        } else {
            console.error('❌ Challan Number Mismatch! Expected:', challanNum, 'Got:', newStudentRes.data.challanNumber);
        }
    } else {
        console.error('❌ Add Student Failed:', newStudentRes.message);
    }
}

verify();
