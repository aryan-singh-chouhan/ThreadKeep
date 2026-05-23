import mongoose from 'mongoose';

const workerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
    },

    speciality: {
      type: String,
      enum: ['stitching', 'cutting', 'both'],
      required: [true, 'Speciality is required']
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  'Worker',
  workerSchema
);