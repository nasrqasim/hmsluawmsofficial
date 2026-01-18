#!/usr/bin/env node

/**
 * VERCEL ENVIRONMENT VARIABLES CHECKLIST
 * Use this to verify environment variables are correctly set in Vercel
 */

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("🔐 VERCEL ENVIRONMENT VARIABLES CHECKLIST");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

console.log("📋 REQUIRED ENVIRONMENT VARIABLES:\n");

console.log("1️⃣ MONGODB_URI");
console.log("   Purpose: MongoDB Atlas connection string");
console.log("   Value: mongodb+srv://hosteladmin:hms1234@cluster0.24i484r.mongodb.net/hms?retryWrites=true&w=majority");
console.log("   Scope: ✅ Production, ✅ Preview, ❌ Development\n");

console.log("2️⃣ JWT_SECRET");
console.log("   Purpose: Secret key for signing JWT tokens");
console.log("   Value: mysecretkey123");
console.log("   Scope: ✅ Production, ✅ Preview, ❌ Development\n");

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("📝 HOW TO SET IN VERCEL DASHBOARD:");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

console.log("Step 1: Go to Vercel Dashboard");
console.log("   → https://vercel.com/dashboard\n");

console.log("Step 2: Select your project");
console.log("   → Click on 'hmsluawms' or your project name\n");

console.log("Step 3: Go to Settings");
console.log("   → Click 'Settings' in the top navigation\n");

console.log("Step 4: Navigate to Environment Variables");
console.log("   → Click 'Environment Variables' in the left sidebar\n");

console.log("Step 5: Add MONGODB_URI");
console.log("   → Click 'Add New'");
console.log("   → Name: MONGODB_URI");
console.log("   → Value: mongodb+srv://hosteladmin:hms1234@cluster0.24i484r.mongodb.net/hms?retryWrites=true&w=majority");
console.log("   → Select: ✅ Production, ✅ Preview");
console.log("   → Click 'Save'\n");

console.log("Step 6: Add JWT_SECRET");
console.log("   → Click 'Add New'");
console.log("   → Name: JWT_SECRET");
console.log("   → Value: mysecretkey123");
console.log("   → Select: ✅ Production, ✅ Preview");
console.log("   → Click 'Save'\n");

console.log("Step 7: Redeploy");
console.log("   → Go to 'Deployments' tab");
console.log("   → Click '...' on the latest deployment");
console.log("   → Click 'Redeploy'");
console.log("   → OR push a new commit to trigger deployment\n");

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("⚠️  IMPORTANT NOTES:");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

console.log("1. Environment variables are NOT automatically deployed");
console.log("   → You must redeploy after adding/changing them\n");

console.log("2. .env.local is ONLY for local development");
console.log("   → It is NOT deployed to Vercel (in .gitignore)\n");

console.log("3. Verify variables are set correctly:");
console.log("   → Settings → Environment Variables");
console.log("   → Should see both MONGODB_URI and JWT_SECRET\n");

console.log("4. After setting variables, you MUST redeploy:");
console.log("   → Option A: Push a new commit");
console.log("   → Option B: Manual redeploy in Vercel dashboard\n");

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("✅ VERIFICATION:");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

console.log("After deployment, check Vercel function logs:");
console.log("   → Should NOT see: 'Please define the MONGODB_URI environment variable'");
console.log("   → Should see: '✅ MongoDB connected'\n");

console.log("If you see warnings about JWT_SECRET:");
console.log("   → '⚠️ WARNING: Using default JWT_SECRET!'");
console.log("   → This means JWT_SECRET is not set in Vercel\n");

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("🔗 QUICK LINKS:");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

console.log("Vercel Dashboard:");
console.log("   https://vercel.com/dashboard\n");

console.log("Your Project (if deployed):");
console.log("   https://hmsluawms.vercel.app\n");

console.log("Login Page:");
console.log("   https://hmsluawms.vercel.app/HTML/login.html\n");

console.log("Vercel Documentation:");
console.log("   https://vercel.com/docs/concepts/projects/environment-variables\n");

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
