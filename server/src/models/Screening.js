import mongoose from 'mongoose';

const ScreeningSchema = new mongoose.Schema(
  {
    submission: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission', required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    venue: { type: String, required: true },
    seatsTotal: { type: Number, default: 100 },
    seatsBooked: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const Screening = mongoose.model('Screening', ScreeningSchema);
