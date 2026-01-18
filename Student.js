import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    fatherName: { type: String },
    registrationNumber: { type: String, required: true, unique: true },
    degree: { type: String },
    department: { type: String },
    semester: { type: Number },
    district: { type: String },
    assignedHostel: { type: String },
    roomNumber: { type: String },
    // New references (non-breaking optional fields)
    hostelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hostel' },
    roomId: { type: String },
    hostelFee: { type: String, default: 'pending' },
    challanNumber: { type: String, required: true, unique: true },
    feeTable: { type: Map, of: String }, // e.g. sem1 -> 'paid'/'pending'
    profileImage: { type: String }, // base64 data URL for simplicity
  },
  { timestamps: true }
);

// Pre-delete middleware for Single Student Deletion (findOneAndDelete)
studentSchema.pre('findOneAndDelete', async function (next) {
  try {
    const doc = await this.model.findOne(this.getQuery());
    if (!doc) return next();

    // Import models to avoid circular dependencies
    const Challan = mongoose.model('Challan');
    const Hostel = mongoose.model('Hostel');
    const Log = mongoose.model('Log');

    // 1. Delete Linked Challans
    await Challan.deleteMany({ studentId: doc._id });

    // 2. Remove from Hostel Room Assignments
    await Hostel.updateMany(
      {},
      { $pull: { "rooms.$[].assignedStudents": doc._id } }
    );

    // 3. Remove Logs (Best effort match by Name OR RegNo)
    await Log.deleteMany({
      description: { $regex: new RegExp(`(${doc.studentName}|${doc.registrationNumber})`, 'i') }
    });

    console.log(`[Cascade Delete] Cleaned up data for student: ${doc.studentName}`);
    next();
  } catch (error) {
    console.error('[Cascade Delete Error]', error);
    next(error);
  }
});

const Student = mongoose.models.Student || mongoose.model('Student', studentSchema);

export default Student;
