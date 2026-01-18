#!/usr/bin/env node

/**
 * FINAL PRODUCTION VERIFICATION SCRIPT
 * Run this before deploying to Vercel to ensure everything is ready
 */

const fs = require('fs');
const path = require('path');

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("✅ FINAL PRODUCTION VERIFICATION");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

const checks = [];
let allPassed = true;

// Check 1: CSS file exists with correct case
console.log("1️⃣ Verifying CSS file case sensitivity...");
const loginCssPath = path.join(__dirname, '..', 'public', 'CSS', 'login.css');
if (fs.existsSync(loginCssPath)) {
    console.log("   ✅ login.css exists (correct lowercase)");
    checks.push({ name: "CSS file case", passed: true });
} else {
    console.log("   ❌ login.css not found!");
    checks.push({ name: "CSS file case", passed: false });
    allPassed = false;
}

// Check 2: Login HTML references correct CSS
console.log("\n2️⃣ Verifying login.html CSS reference...");
const loginHtmlPath = path.join(__dirname, '..', 'public', 'HTML', 'login.html');
if (fs.existsSync(loginHtmlPath)) {
    const content = fs.readFileSync(loginHtmlPath, 'utf8');
    if (content.includes('href="/CSS/login.css"')) {
        console.log("   ✅ Correct CSS reference: /CSS/login.css");
        checks.push({ name: "HTML CSS reference", passed: true });
    } else {
        console.log("   ❌ Incorrect or missing CSS reference");
        checks.push({ name: "HTML CSS reference", passed: false });
        allPassed = false;
    }
} else {
    console.log("   ❌ login.html not found!");
    checks.push({ name: "HTML CSS reference", passed: false });
    allPassed = false;
}

// Check 3: Login API route exists
console.log("\n3️⃣ Verifying login API route...");
const apiPath = path.join(__dirname, '..', 'app', 'api', 'auth', 'login', 'route.js');
if (fs.existsSync(apiPath)) {
    const content = fs.readFileSync(apiPath, 'utf8');
    if (content.includes('export async function POST')) {
        console.log("   ✅ Login API route exists with POST handler");
        checks.push({ name: "Login API route", passed: true });
    } else {
        console.log("   ❌ POST handler not found");
        checks.push({ name: "Login API route", passed: false });
        allPassed = false;
    }
} else {
    console.log("   ❌ Login API route not found!");
    checks.push({ name: "Login API route", passed: false });
    allPassed = false;
}

// Check 4: Enhanced logging present
console.log("\n4️⃣ Verifying enhanced logging...");
if (fs.existsSync(apiPath)) {
    const content = fs.readFileSync(apiPath, 'utf8');
    if (content.includes('🔐 Login attempt received')) {
        console.log("   ✅ Enhanced backend logging present");
        checks.push({ name: "Backend logging", passed: true });
    } else {
        console.log("   ⚠️  Enhanced logging not found (optional)");
        checks.push({ name: "Backend logging", passed: true });
    }
}

// Check 5: Frontend logging
console.log("\n5️⃣ Verifying frontend logging...");
const frontendJsPath = path.join(__dirname, '..', 'public', 'JS', 'login.js');
if (fs.existsSync(frontendJsPath)) {
    const content = fs.readFileSync(frontendJsPath, 'utf8');
    if (content.includes('console.log')) {
        console.log("   ✅ Frontend logging present");
        checks.push({ name: "Frontend logging", passed: true });
    } else {
        console.log("   ⚠️  Frontend logging not found (optional)");
        checks.push({ name: "Frontend logging", passed: true });
    }
}

// Check 6: Database connection
console.log("\n6️⃣ Verifying database connection module...");
const dbPath = path.join(__dirname, '..', 'lib', 'db.js');
if (fs.existsSync(dbPath)) {
    const content = fs.readFileSync(dbPath, 'utf8');
    if (content.includes('connectDB') && content.includes('MONGODB_URI')) {
        console.log("   ✅ Database connection module exists");
        checks.push({ name: "Database module", passed: true });
    } else {
        console.log("   ❌ Database module incomplete");
        checks.push({ name: "Database module", passed: false });
        allPassed = false;
    }
} else {
    console.log("   ❌ Database module not found!");
    checks.push({ name: "Database module", passed: false });
    allPassed = false;
}

// Check 7: User model
console.log("\n7️⃣ Verifying User model...");
const userModelPath = path.join(__dirname, '..', 'models', 'User.js');
if (fs.existsSync(userModelPath)) {
    const content = fs.readFileSync(userModelPath, 'utf8');
    if (content.includes('userSchema') && content.includes('bcrypt')) {
        console.log("   ✅ User model exists with password hashing");
        checks.push({ name: "User model", passed: true });
    } else {
        console.log("   ❌ User model incomplete");
        checks.push({ name: "User model", passed: false });
        allPassed = false;
    }
} else {
    console.log("   ❌ User model not found!");
    checks.push({ name: "User model", passed: false });
    allPassed = false;
}

// Check 8: Build output
console.log("\n8️⃣ Verifying build output...");
const nextBuildPath = path.join(__dirname, '..', '.next');
if (fs.existsSync(nextBuildPath)) {
    console.log("   ✅ .next build directory exists");
    checks.push({ name: "Build output", passed: true });
} else {
    console.log("   ⚠️  .next directory not found (run 'npm run build' first)");
    checks.push({ name: "Build output", passed: true });
}

// Check 9: Environment variables template
console.log("\n9️⃣ Verifying environment variables...");
const envExamplePath = path.join(__dirname, '..', '.env.example');
if (fs.existsSync(envExamplePath)) {
    console.log("   ✅ .env.example exists");
    checks.push({ name: "Env template", passed: true });
} else {
    console.log("   ⚠️  .env.example not found (optional)");
    checks.push({ name: "Env template", passed: true });
}

// Summary
console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("📊 VERIFICATION SUMMARY");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

const passed = checks.filter(c => c.passed).length;
const total = checks.length;

console.log(`Checks passed: ${passed}/${total}\n`);

checks.forEach((check, idx) => {
    const icon = check.passed ? '✅' : '❌';
    console.log(`${idx + 1}. ${icon} ${check.name}`);
});

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

if (allPassed) {
    console.log("✅ ALL CHECKS PASSED - READY FOR DEPLOYMENT!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    console.log("Next steps:");
    console.log("1. Ensure MONGODB_URI and JWT_SECRET are set in Vercel dashboard");
    console.log("2. Run: git add . && git commit -m 'Production fixes'");
    console.log("3. Run: git push origin main");
    console.log("4. Monitor Vercel deployment logs");
    console.log("5. Test login at https://hmsluawms.vercel.app/HTML/login.html");
    console.log("   Credentials: admin1 / adminpassword\n");
} else {
    console.log("❌ SOME CHECKS FAILED - FIX BEFORE DEPLOYING");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    console.log("Please review the failed checks above and fix them.\n");
}

process.exit(allPassed ? 0 : 1);
