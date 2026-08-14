export type LeaveStatus = "pending" | "approved" | "rejected";

export type Leave = {
  _id: string;
  employeeId: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    department: string;
    title: string;
  } | null;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  decisionAt?: string;
};
