import mongoose from 'mongoose';

const logSchema = new mongoose.Schema(
  {
    action: String,
    description: String,
    username: String,
    role: String,
    hostel: String,
  },
  { timestamps: true }
);

const Log = mongoose.models.Log || mongoose.model('Log', logSchema);

export default Log;
