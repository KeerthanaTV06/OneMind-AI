import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: true,
      enum: ['user', 'assistant'],
    },
    content: {
      type: String,
      required: true,
    },
    language: {
      type: String,
      default: 'en',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    contextSnapshot: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  { timestamps: true }
);

chatSchema.index({ createdAt: -1 });

export default mongoose.model('Chat', chatSchema);
