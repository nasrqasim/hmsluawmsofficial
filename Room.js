import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
    {
        roomNo: { type: String, required: true }, // e.g. "A-01"
        hostelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hostel', required: true },
        capacity: { type: Number, required: true },
        occupants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }]
    },
    { timestamps: true }
);

// Ensure unique room numbers per hostel
roomSchema.index({ hostelId: 1, roomNo: 1 }, { unique: true });

const Room = mongoose.models.Room || mongoose.model('Room', roomSchema);

export default Room;
