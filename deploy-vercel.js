const { execSync } = require('child_process');

console.log('🚀 Deploying to Vercel...');

try {
  // Install Vercel CLI if not installed
  execSync('npm install -g vercel', { stdio: 'inherit' });
  
  // Deploy to Vercel
  execSync('vercel --prod', { stdio: 'inherit' });
  
  console.log('✅ Deployment complete!');
} catch (error) {
  console.error('❌ Deployment failed:', error.message);
}
