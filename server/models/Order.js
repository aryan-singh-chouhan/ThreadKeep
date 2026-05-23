import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer ID is required']
    },

    billNo: {
      type: String,
      unique: true,
    },

    items: [
      {
        type: {
          type: String,
          enum: ['shirt', 'trouser', 'kurta', 'other'],
        },

        qty: Number,

        fabricDetails: String,

        notes: String,

        price: Number,
      },
    ],

    status: {
      type: String,
      enum: [
        'received',
        'cutting',
        'assigned',
        'stitching',
        'complete',
        'delivered',
      ],
      default: 'received',
    },

    workerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Worker',
      default: null
    },

    // Expected date when worker should submit the stitched item back to shop owner
    workerSubmitDate: {
      type: Date,
    },

    // Actual timestamp when worker submitted the stitched item back to shop owner
    workerSubmittedAt: {
      type: Date,
    },

    deliveryDate: {
      type: Date,
    },

    advancePaid: {
      type: Number,
      default: 0,
    },

    totalAmount: {
      type: Number,
      default: 0,
    },

    remarks: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate billNo before saving
orderSchema.pre('save', async function () {
  if (!this.billNo) {
    const count = await this.constructor.countDocuments();

    this.billNo =
      'BILL-' + String(count + 1).padStart(3, '0');
  }
});

// Indexes
orderSchema.index({ customerId: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ deliveryDate: 1 });
orderSchema.index({ workerId: 1 });
orderSchema.index({ workerSubmitDate: 1 });

export default mongoose.model('Order', orderSchema);