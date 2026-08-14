import mongoose, { type InferSchemaType } from "mongoose";

export type ActivityAction =
  | "employee_created"
  | "employee_status_changed"
  | "employee_terminated"
  | "leave_requested"
  | "leave_decided";

const activitySchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true },
    action: {
      type: String,
      required: true,
      enum: [
        "employee_created",
        "employee_status_changed",
        "employee_terminated",
        "leave_requested",
        "leave_decided",
      ],
    },
    actorUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    actorRole: { type: String, required: true, trim: true },
    targetType: { type: String, required: true, trim: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
    summary: { type: String, required: true, trim: true },
    metadata: { type: Object, required: false },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

activitySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type Activity = InferSchemaType<typeof activitySchema>;

export const activityModel = mongoose.model("Activity", activitySchema);
