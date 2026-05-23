import mongoose  from "mongoose";
const adminSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required']
    }
  },
  { timestamps: true }
);

export default mongoose.model('Admin', adminSchema);