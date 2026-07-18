import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ['alert', 'info', 'warning', 'emergency', 'system'],
    },
    message: {
      type: String,
      required: true,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'low',
    },
    targetRole: {
      type: String,
      enum: ['all', 'fan', 'organizer', 'volunteer', 'staff', 'admin'],
      default: 'all',
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ read: 1, createdAt: -1 });

export default mongoose.model('Notification', notificationSchema);
