import dotenv from 'dotenv';
import initializeDefaultData from '../lib/initData.js';

// Load environment variables
dotenv.config({ path: '.env.local' });

// Initialize default data
initializeDefaultData().then(() => {
  console.log('Data initialization completed');
  process.exit(0);
}).catch(error => {
  console.error('Data initialization failed:', error);
  process.exit(1);
});
