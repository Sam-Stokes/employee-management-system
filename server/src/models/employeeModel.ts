import mongoose, {
  type HydratedDocument,
  type InferSchemaType,
} from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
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
  },
  { timestamps: true },
);

export type Employee = InferSchemaType<typeof employeeSchema>;

export type EmployeeDocument = HydratedDocument<Employee>;

export const employeeModel = mongoose.model<Employee>(
  "Employee",
  employeeSchema,
);
