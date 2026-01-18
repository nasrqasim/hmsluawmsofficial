import connectDB from './db.js';
import Hostel from '../models/Hostel.js';
import User from '../models/User.js';
import { hashPassword } from './helpers.js';

const initializeDefaultData = async () => {
  try {
    await connectDB();
    
    // Define the 4 required hostels with their specifications (used only if DB empty)
    const requiredHostels = [
      {
        name: 'Yousaf Aziz Magsi Hostel',
        numberOfRooms: 110,
        capacityPerRoom: 4,
        totalCapacity: 440,
        warden: 'TBA'
      },
      {
        name: 'Hingol Hostel',
        numberOfRooms: 104,
        capacityPerRoom: 3,
        totalCapacity: 312,
        warden: 'TBA'
      },
      {
        name: 'Armabel Hostel',
        numberOfRooms: 126,
        capacityPerRoom: 3,
        totalCapacity: 378,
        warden: 'TBA'
      },
      {
        name: 'Porali Hostel',
        numberOfRooms: 50,
        capacityPerRoom: 3,
        totalCapacity: 150,
        warden: 'TBA'
      }
    ];

    // Seed only if collection is empty (preserve existing/updated data across restarts)
    const hostelCount = await Hostel.countDocuments();
    console.log(`Found ${hostelCount} hostels in database`);
    if (hostelCount === 0) {
      await Hostel.insertMany(requiredHostels);
      console.log('Created required hostels:', requiredHostels.map(h => h.name));
    } else {
      console.log('Hostels already exist; skipping seed');
    }

    // Ensure default Admin exists as per requirements
    let existingAdmin = await User.findOne({ $or: [{ username: 'Admin' }, { email: 'Admin@3456!' }] });
    if (!existingAdmin) {
      const hashed = await hashPassword('Admin@3456!');
      await User.create({
        username: 'Admin',
        email: 'Admin@3456!',
        password: hashed,
        role: 'admin',
        assignedHostels: []
      });
      console.log('Default Admin user created');
    } else if (!existingAdmin.password) {
      const hashed = await hashPassword('Admin@3456!');
      existingAdmin.password = hashed;
      existingAdmin.role = existingAdmin.role || 'admin';
      await existingAdmin.save();
      console.log('Default Admin password set');
    }

    console.log('Data initialization completed successfully');
  } catch (error) {
    console.error('Error initializing default data:', error);
  }
};

export default initializeDefaultData;
