import mongoose from 'mongoose';

const simulationSnapshotSchema = new mongoose.Schema(
  {
    state: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true }
);

simulationSnapshotSchema.index({ createdAt: -1 });

export default mongoose.model('SimulationSnapshot', simulationSnapshotSchema);
