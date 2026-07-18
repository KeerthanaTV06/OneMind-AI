import mongoose from 'mongoose';

const aiSummarySchema = new mongoose.Schema(
  {
    summary: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: ['dashboard', 'crowd', 'emergency', 'accessibility'],
    },
    contextSnapshot: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  { timestamps: true }
);

export default mongoose.model('AISummary', aiSummarySchema);
