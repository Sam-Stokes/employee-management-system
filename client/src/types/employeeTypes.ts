export type Employee = {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  title: string;
  startDate: string;
  managerName?: string;
  isActive: boolean;
  employmentStatus: "active" | "terminated" | "resigned";
  separationReason?: string;
  lastDay?: string;
};
