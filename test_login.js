const http = require('http');

const users = [
    { username: 'ali', password: 'Warden123!', name: 'Warden (Ali)' },
    { username: 'visitor', password: 'Visitor123!', name: 'Visitor' },
    { username: 'vc_user', password: 'Password123!', name: 'VC' },
    { username: 'provc_user', password: 'Password123!', name: 'Pro-VC' },
    { username: 'dsa_user', password: 'Password123!', name: 'DSA' }
];

function login(user) {
    return new Promise((resolve) => {
        const data = JSON.stringify({ username: user.username, password: user.password });

        const options = {
            hostname: 'localhost',
            port: 3000,
            path: '/api/auth/login',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': data.length
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(body);
                    resolve({ name: user.name, success: json.success, role: json.data?.user?.role, message: json.message });
                } catch (e) {
                    resolve({ name: user.name, success: false, message: 'Parse Error: ' + body });
                }
            });
        });

        req.on('error', (e) => {
            resolve({ name: user.name, success: false, message: 'Request Error: ' + e.message });
        });

        req.write(data);
        req.end();
    });
}

async function run() {
    console.log('Verifying Logins...');
    for (const u of users) {
        const result = await login(u);
        const status = result.success ? '✅ Success' : '❌ Failed';
        console.log(`${status} - ${result.name}: Role = ${result.role} (${result.message || ''})`);
    }
}

run();
