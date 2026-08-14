import mongoose, { type InferSchemaType } from 'mongoose';

export type UserRole = 'admin' | 'hr' | 'employee';

const userSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, required: true, enum: ['admin', 'hr', 'employee'] },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: false },
    expiresAt: { type: Date, required: true }
  },
  { timestamps: true }
);

userSchema.index({ sessionId: 1, email: 1 }, { unique: true });
userSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type User = InferSchemaType<typeof userSchema>;

export const userModel = mongoose.model('User', userSchema);
