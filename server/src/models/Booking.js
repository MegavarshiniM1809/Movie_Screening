import mongoose from 'mongoose';

const BookingSchema = new mongoose.Schema(
  {
    screening: { type: mongoose.Schema.Types.ObjectId, ref: 'Screening', required: true },
    userName: { type: String, required: true, trim: true },
    userEmail: { type: String, required: true, trim: true },
    seatsCount: { type: Number, required: true, min: 1, default: 1 }
  },
  { timestamps: true }
);

export const Booking = mongoose.model('Booking', BookingSchema);
