#!/usr/bin/env node

/**
 * PRODUCTION AUDIT & FIX SCRIPT
 * This script identifies and fixes all critical issues preventing login on Vercel
 */

const fs = require('fs');
const path = require('path');

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("🔧 PRODUCTION-LEVEL AUDIT & FIX");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

const issues = [];
const fixes = [];

// Issue 1: Case-sensitive file naming (Login.css vs login.css)
console.log("1️⃣ Checking CSS file case sensitivity...");
const loginCssPath = path.join(__dirname, '..', 'public', 'CSS', 'Login.css');
const loginCssPathLower = path.join(__dirname, '..', 'public', 'CSS', 'login.css');

if (fs.existsSync(loginCssPath) && !fs.existsSync(loginCssPathLower)) {
    issues.push("❌ CRITICAL: Login.css exists but referenced as login.css (case mismatch)");
    console.log("   ❌ Found: Login.css (capital L)");
    console.log("   ❌ Referenced as: login.css (lowercase l)");
    console.log("   ⚠️  This works on Windows but FAILS on Linux (Vercel)");

    // Fix: Rename to lowercase
    try {
        fs.renameSync(loginCssPath, loginCssPathLower);
        fixes.push("✅ Renamed Login.css → login.css");
        console.log("   ✅ FIXED: Renamed to login.css\n");
    } catch (err) {
        console.log(`   ❌ Failed to rename: ${err.message}\n`);
    }
} else if (fs.existsSync(loginCssPathLower)) {
    console.log("   ✅ login.css exists with correct casing\n");
} else {
    issues.push("❌ CRITICAL: login.css not found!");
    console.log("   ❌ login.css not found!\n");
}

// Issue 2: Check for duplicate nested directories
console.log("2️⃣ Checking for duplicate nested directories...");
const nestedCSS = path.join(__dirname, '..', 'public', 'CSS', 'CSS');
const nestedHTML = path.join(__dirname, '..', 'public', 'HTML', 'HTML');
const nestedJS = path.join(__dirname, '..', 'public', 'JS', 'JS');

let foundNested = false;
[nestedCSS, nestedHTML, nestedJS].forEach(dir => {
    if (fs.existsSync(dir)) {
        issues.push(`❌ Duplicate nested directory: ${dir}`);
        console.log(`   ❌ Found duplicate: ${dir}`);
        foundNested = true;
    }
});

if (!foundNested) {
    console.log("   ✅ No duplicate nested directories\n");
} else {
    console.log("   ⚠️  Remove these manually to avoid confusion\n");
}

// Issue 3: Verify login.html exists and has correct paths
console.log("3️⃣ Checking login.html paths...");
const loginHtmlPath = path.join(__dirname, '..', 'public', 'HTML', 'login.html');

if (fs.existsSync(loginHtmlPath)) {
    const content = fs.readFileSync(loginHtmlPath, 'utf8');

    // Check CSS reference
    if (content.includes('href="/CSS/login.css"')) {
        console.log("   ✅ CSS reference: /CSS/login.css (correct)\n");
    } else if (content.includes('href="/CSS/Login.css"')) {
        issues.push("❌ login.html references /CSS/Login.css (wrong case)");
        console.log("   ❌ References: /CSS/Login.css (wrong case)");

        // Fix it
        const fixed = content.replace(/href="\/CSS\/Login\.css"/g, 'href="/CSS/login.css"');
        fs.writeFileSync(loginHtmlPath, fixed, 'utf8');
        fixes.push("✅ Fixed CSS reference in login.html");
        console.log("   ✅ FIXED: Updated to /CSS/login.css\n");
    } else {
        issues.push("❌ login.html missing CSS reference");
        console.log("   ❌ CSS reference not found\n");
    }

    // Check JS reference
    if (content.includes('src="/JS/login.js"')) {
        console.log("   ✅ JS reference: /JS/login.js (correct)");
    } else {
        issues.push("❌ login.html missing or incorrect JS reference");
        console.log("   ❌ JS reference issue");
    }
} else {
    issues.push("❌ CRITICAL: login.html not found!");
    console.log("   ❌ login.html not found!\n");
}

// Issue 4: Check environment variable configuration
console.log("\n4️⃣ Checking environment variables...");
const envPath = path.join(__dirname, '..', '.env.local');

if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');

    if (envContent.includes('MONGODB_URI=')) {
        console.log("   ✅ MONGODB_URI is set in .env.local");
    } else {
        issues.push("❌ MONGODB_URI not found in .env.local");
        console.log("   ❌ MONGODB_URI not found");
    }

    if (envContent.includes('JWT_SECRET=')) {
        console.log("   ✅ JWT_SECRET is set in .env.local");
    } else {
        issues.push("❌ JWT_SECRET not found in .env.local");
        console.log("   ❌ JWT_SECRET not found");
    }
} else {
    console.log("   ⚠️  .env.local not found (OK for production, must be set in Vercel)");
}

// Issue 5: Check API route
console.log("\n5️⃣ Checking API route...");
const apiLoginPath = path.join(__dirname, '..', 'app', 'api', 'auth', 'login', 'route.js');

if (fs.existsSync(apiLoginPath)) {
    console.log("   ✅ API route exists: /app/api/auth/login/route.js");

    const apiContent = fs.readFileSync(apiLoginPath, 'utf8');

    if (apiContent.includes('export async function POST')) {
        console.log("   ✅ POST handler defined");
    } else {
        issues.push("❌ POST handler not found in login route");
        console.log("   ❌ POST handler missing");
    }

    if (apiContent.includes('connectDB')) {
        console.log("   ✅ Database connection imported");
    } else {
        issues.push("❌ Database connection not imported");
        console.log("   ❌ Database connection missing");
    }
} else {
    issues.push("❌ CRITICAL: Login API route not found!");
    console.log("   ❌ Login API route not found!");
}

// Summary
console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("📊 AUDIT SUMMARY");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

if (issues.length === 0) {
    console.log("✅ No issues found! System appears healthy.\n");
} else {
    console.log(`❌ Found ${issues.length} issue(s):\n`);
    issues.forEach((issue, idx) => {
        console.log(`   ${idx + 1}. ${issue}`);
    });
    console.log("");
}

if (fixes.length > 0) {
    console.log(`✅ Applied ${fixes.length} fix(es):\n`);
    fixes.forEach((fix, idx) => {
        console.log(`   ${idx + 1}. ${fix}`);
    });
    console.log("");
}

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("✅ AUDIT COMPLETE");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

if (fixes.length > 0) {
    console.log("⚠️  NEXT STEPS:");
    console.log("   1. Test locally: npm run dev");
    console.log("   2. Build: npm run build");
    console.log("   3. Commit changes: git add . && git commit -m 'Fix case sensitivity issues'");
    console.log("   4. Push to trigger Vercel redeploy: git push");
    console.log("");
}
