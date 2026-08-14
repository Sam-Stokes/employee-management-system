export type ActivityAction =
  | "employee_created"
  | "employee_status_changed"
  | "employee_terminated"
  | "leave_requested"
  | "leave_decided";

export type Activity = {
  _id: string;
  action: ActivityAction;
  actorUserId: string;
  actorRole: string;
  targetType: string;
  targetId: string;
  summary: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};
