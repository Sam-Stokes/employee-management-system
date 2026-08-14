import crypto from "node:crypto";
import { connectDb } from "../config/db.js";
import { employeeModel } from "../models/employeeModel.js";
import { leaveModel } from "../models/leaveModel.js";
import { userModel } from "../models/userModel.js";
import { passwordService } from "../services/passwordService.js";
import { getExpiresAt } from "../utils/sessionTtl.js";
import type { EmployeeDocument } from "../models/employeeModel.js";

export const seedSession = async (sessionId: string, expiresAt: Date) => {
  const employees = await employeeModel.insertMany([
    {
      sessionId,
      expiresAt,
      firstName: "Emily",
      lastName: "Stone",
      email: "employee1@ems.dev",
      department: "Engineering",
      title: "Software Engineer",
      startDate: new Date("2024-02-01"),
      managerName: "HR Manager",
      isActive: true,
    },
    {
      sessionId,
      expiresAt,
      firstName: "Noah",
      lastName: "Park",
      email: "employee2@ems.dev",
      department: "Engineering",
      title: "QA Engineer",
      startDate: new Date("2024-03-15"),
      managerName: "HR Manager",
      isActive: true,
    },
    {
      sessionId,
      expiresAt,
      firstName: "Mia",
      lastName: "Reed",
      email: "employee3@ems.dev",
      department: "Finance",
      title: "Accountant",
      startDate: new Date("2023-10-10"),
      managerName: "HR Manager",
      isActive: true,
    },
  ]);

  const passwordHash = await passwordService.hash("Password123!");

  const admin = await userModel.create({
    sessionId,
    expiresAt,
    email: "admin@ems.dev",
    passwordHash,
    role: "admin",
  });
  const hr = await userModel.create({
    sessionId,
    expiresAt,
    email: "hr@ems.dev",
    passwordHash,
    role: "hr",
  });

  const employeeUsers = await userModel.insertMany(
    employees.map((e: EmployeeDocument) => ({
      sessionId,
      expiresAt,
      email: e.email,
      passwordHash,
      role: "employee",
      employeeId: e._id,
    })),
  );

  await leaveModel.insertMany([
    {
      sessionId,
      expiresAt,
      employeeId: employees[0]!._id,
      requestedByUserId: employeeUsers[0]!._id,
      startDate: new Date("2026-06-15"),
      endDate: new Date("2026-06-17"),
      reason: "Family event",
      status: "pending",
    },
    {
      sessionId,
      expiresAt,
      employeeId: employees[1]!._id,
      requestedByUserId: employeeUsers[1]!._id,
      startDate: new Date("2026-06-05"),
      endDate: new Date("2026-06-06"),
      reason: "Medical appointment",
      status: "approved",
      decisionByUserId: hr._id,
      decisionAt: new Date("2026-06-01"),
    },
    {
      sessionId,
      expiresAt,
      employeeId: employees[2]!._id,
      requestedByUserId: employeeUsers[2]!._id,
      startDate: new Date("2026-05-20"),
      endDate: new Date("2026-05-22"),
      reason: "Personal leave",
      status: "rejected",
      decisionByUserId: admin._id,
      decisionAt: new Date("2026-05-10"),
    },
  ]);
};

const isMain = import.meta.url === `file://${process.argv[1]}`;

if (isMain) {
  const run = async () => {
    await connectDb();
    const sessionId = crypto.randomUUID();
    await seedSession(sessionId, getExpiresAt());

    console.log("Seed complete");
    console.log("Session ID:", sessionId);
    console.log("Admin: admin@ems.dev / Password123!");
    console.log("HR: hr@ems.dev / Password123!");
    console.log("Employee: employee1@ems.dev / Password123!");

    process.exit(0);
  };

  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
