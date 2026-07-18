import mongoose from 'mongoose';

const medicalReportSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'resolved'],
      default: 'active',
    },
    responseTimeMinutes: {
      type: Number,
    },
    patientInfo: {
      type: String,
    },
  },
  { timestamps: true }
);

medicalReportSchema.index({ status: 1 });

export default mongoose.model('MedicalReport', medicalReportSchema);
