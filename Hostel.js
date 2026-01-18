import mongoose from 'mongoose';



const hostelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    warden: { type: String },
    imageUrl: { type: String },
    // Configuration for room generation
    roomsPerBlock: { type: Number, required: true },
    capacityPerRoom: { type: Number, required: true },
    // Blocks as simple array of strings e.g. ["A", "B"]
    blocks: {
      type: [String],
      required: true
    },
    // Computed totals
    totalRooms: { type: Number, default: 0 },
    totalCapacity: { type: Number, default: 0 }
  },
  { timestamps: true }
);

// Add pre-delete middleware for cascading operations
hostelSchema.pre('deleteOne', { document: true, query: false }, async function () {
  const hostelName = this.name;

  // Import Student and Challan models to avoid circular dependencies
  const Student = mongoose.model('Student');
  const Challan = mongoose.model('Challan');
  const Log = mongoose.model('Log');

  // Remove students assigned to this hostel
  await Student.deleteMany({ assignedHostel: hostelName });

  // Remove challans for students in this hostel
  const studentsInHostel = await Student.find({ assignedHostel: hostelName }).distinct('_id');
  await Challan.deleteMany({ studentId: { $in: studentsInHostel } });

  // Log the cascading deletion
  await Log.create({
    action: 'CASCADE_DELETE',
    description: `Cascading deletion for hostel: ${hostelName}`,
    username: 'system',
    role: 'system',
    entityType: 'Hostel',
    additionalData: {
      deletedStudents: studentsInHostel.length,
      deletedChallans: await Challan.countDocuments({ studentId: { $in: studentsInHostel } })
    }
  });
});

const Hostel = mongoose.models.Hostel || mongoose.model('Hostel', hostelSchema);

export default Hostel;
