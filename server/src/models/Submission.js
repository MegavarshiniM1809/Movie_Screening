import mongoose from 'mongoose';

const SubmissionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    director: { type: String, required: true, trim: true },
    genre: { type: String, required: true, trim: true },
    duration: { type: Number, required: true, min: 1 },
    description: { type: String, default: '' },
    requestedDate: { type: Date },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    teamName: { type: String, trim: true },
    rejectionReason: { type: String, trim: true } // Admin can provide reason for rejection
  },
  { timestamps: true }
);

export const Submission = mongoose.model('Submission', SubmissionSchema);
