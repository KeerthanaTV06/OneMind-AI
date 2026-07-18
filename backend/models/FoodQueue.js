import mongoose from 'mongoose';

const foodQueueSchema = new mongoose.Schema(
  {
    courts: [
      {
        name: String,
        queueMinutes: Number,
        popularity: {
          type: String,
          enum: ['low', 'medium', 'high'],
        },
      },
    ],
    avgQueueMinutes: {
      type: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model('FoodQueue', foodQueueSchema);
