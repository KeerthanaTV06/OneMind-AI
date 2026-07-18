import mongoose from 'mongoose';

const parkingSchema = new mongoose.Schema(
  {
    lots: [
      {
        name: String,
        capacity: Number,
        occupied: Number,
      },
    ],
    totalPercent: {
      type: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Parking', parkingSchema);
