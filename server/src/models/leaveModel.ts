import mongoose, { type InferSchemaType } from 'mongoose';

export type LeaveStatus = 'pending' | 'approved' | 'rejected';

const leaveSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    requestedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    reason: { type: String, required: true, trim: true },
    status: { type: String, required: true, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    decisionByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
    decisionAt: { type: Date, required: false },
    expiresAt: { type: Date, required: true }
  },
  { timestamps: true }
);

leaveSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type Leave = InferSchemaType<typeof leaveSchema>;

export const leaveModel = mongoose.model('Leave', leaveSchema);
