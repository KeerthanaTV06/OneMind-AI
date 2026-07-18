import mongoose from 'mongoose';

const carbonAnalyticsSchema = new mongoose.Schema(
  {
    currentKg: {
      type: Number,
      required: true,
    },
    offsetPercentage: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('CarbonAnalytics', carbonAnalyticsSchema);
