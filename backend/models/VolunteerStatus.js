import mongoose from 'mongoose';

const volunteerStatusSchema = new mongoose.Schema(
  {
    total: {
      type: Number,
      required: true,
    },
    deployed: {
      type: Number,
      required: true,
    },
    available: {
      type: Number,
      required: true,
    },
    byZone: {
      type: Map,
      of: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model('VolunteerStatus', volunteerStatusSchema);
