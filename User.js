import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['Admin', 'Warden', 'Visitor', 'VC', 'Pro-VC', 'Director Student Affairs'],
      default: 'Visitor'
    },
    assignedHostels: [{ type: String }], // Array of hostel names or IDs
    plainPassword: { type: String }, // For Admin visibility (Requirement)
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  // Store the plain password before hashing
  this.plainPassword = this.password;
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User;
