import mongoose from 'mongoose';

const crowdDensitySchema = new mongoose.Schema(
  {
    gates: [
      {
        gateId: String,
        name: String,
        occupancy: Number,
        trend: {
          type: String,
          enum: ['rising', 'falling', 'stable'],
        },
      },
    ],
    avgOccupancy: {
      type: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model('CrowdDensity', crowdDensitySchema);
