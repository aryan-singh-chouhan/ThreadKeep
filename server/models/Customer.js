import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
    },

    address: {
      type: String,
      trim: true,
    },

    measurements: {
      SHIRT: {
        chest: Number,
        waist: Number,
        stomach: Number,
        hips: Number,
        shoulder: Number,
        sleeveLength: Number,
        neck: Number,
        shirtLength: Number,
        armhole: Number,
      },

      TROUSER: {
        trouserWaist: Number,
        trouserHips: Number,
        thigh: Number,
        knee: Number,
        mori: Number,
        inseam: Number,
        leg: Number,
        trouserLength: Number,
      },
    },
  },
  {
    timestamps: true,
  }
);

// customerSchema.index({ phone: 1 });
customerSchema.index({ name: 1 });

export default mongoose.model('Customer', customerSchema);