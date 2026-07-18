import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    displayName: {
      type: String,
      trim: true,
      default: 'Fan',
    },
    role: {
      type: String,
      enum: ['fan', 'organizer', 'volunteer', 'staff', 'admin'],
      default: 'fan',
    },
    languagePreference: {
      type: String,
      default: 'en',
    },
    accessibilityProfile: {
      type: String,
      enum: ['none', 'wheelchair', 'visual', 'hearing', 'senior', 'family'],
      default: 'none',
    },
    refreshToken: {
      type: String,
      select: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
