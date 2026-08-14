import mongoose, { type InferSchemaType } from 'mongoose';

export type UserRole = 'admin' | 'hr' | 'employee';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, required: true, enum: ['admin', 'hr', 'employee'] },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: false }
  },
  { timestamps: true }
);

export type User = InferSchemaType<typeof userSchema>;

export const userModel = mongoose.model('User', userSchema);
