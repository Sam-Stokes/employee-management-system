import mongoose, {
  type HydratedDocument,
  type InferSchemaType,
} from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    department: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    managerName: { type: String, required: false, trim: true },
    isActive: { type: Boolean, required: true, default: true },
    employmentStatus: {
      type: String,
      required: true,
      enum: ["active", "terminated", "resigned"],
      default: "active",
    },
    separationReason: { type: String, required: false, trim: true },
    lastDay: { type: Date, required: false },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

employeeSchema.index({ sessionId: 1, email: 1 }, { unique: true });
employeeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type Employee = InferSchemaType<typeof employeeSchema>;

export type EmployeeDocument = HydratedDocument<Employee>;

export const employeeModel = mongoose.model<Employee>(
  "Employee",
  employeeSchema,
);
