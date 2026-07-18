import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: [
        'fire',
        'medical',
        'lost_child',
        'crowd_panic',
        'suspicious_activity',
        'structural',
        'weather',
        'emergency',
        'other',
      ],
    },
    description: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    severity: {
      type: String,
      required: true,
      enum: ['low', 'medium', 'high', 'critical'],
    },
    aiResponse: {
      type: String,
    },
    status: {
      type: String,
      enum: ['active', 'responding', 'resolved', 'false_alarm'],
      default: 'active',
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    resolvedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1 });
incidentSchema.index({ createdAt: -1 });

export default mongoose.model('Incident', incidentSchema);
