import mongoose from 'mongoose';

const challanSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    studentName: String,
    registrationNumber: String,
    department: String,
    semester: Number,
    challanNumber: { type: String, required: true, unique: true },
    amount: Number,
    dueDate: Date,
    status: { type: String, enum: ['pending', 'paid', 'overdue', 'cancelled'], default: 'pending' },
  },
  { timestamps: true }
);

const Challan = mongoose.models.Challan || mongoose.model('Challan', challanSchema);

export default Challan;
