import mongoose from 'mongoose';

const transportSchema = new mongoose.Schema(
  {
    lines: [
      {
        name: String,
        status: {
          type: String,
          enum: ['on-time', 'delayed', 'suspended'],
        },
        nextArrival: String,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('Transport', transportSchema);
