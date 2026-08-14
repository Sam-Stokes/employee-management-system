import type { Response } from "express";
import { z } from "zod";
import { employeeModel } from "../models/employeeModel.js";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { activityService } from "../services/activityService.js";
import { getExpiresAt } from "../utils/sessionTtl.js";

const employeeCreateSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  department: z.string().min(1),
  title: z.string().min(1),
  startDate: z.string().min(1),
  managerName: z.string().optional(),
  isActive: z.boolean().optional(),
  employmentStatus: z.enum(["active", "terminated", "resigned"]).optional(),
  separationReason: z.string().optional(),
  lastDay: z.string().optional(),
});

const employeeUpdateSchema = employeeCreateSchema.partial();

const employeeListPagedQuerySchema = z.object({
  q: z.string().optional(),
  department: z.string().optional(),
  status: z.enum(["active", "terminated", "resigned"]).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export const employeeController = {
  list: async (req: AuthedRequest, res: Response) => {
    const role = req.auth!.role;

    if (role === "employee") {
      const employeeId = req.auth!.employeeId;
      if (!employeeId) {
        res.status(403).json({ message: "No employee profile linked" });
        return;
      }

      const employee = await employeeModel.findOne({
        _id: employeeId,
        sessionId: req.sessionId,
      });
      if (!employee) {
        res.status(404).json({ message: "Employee not found" });
        return;
      }

      res.json([employee]);
      return;
    }

    const employees = await employeeModel
      .find({ sessionId: req.sessionId })
      .sort({ createdAt: -1 });
    res.json(employees);
  },

  listPaged: async (req: AuthedRequest, res: Response) => {
    const role = req.auth!.role;
    if (role === "employee") {
      res.status(403).json({ message: "Forbidden" });
      return;
    }

    const parsed = employeeListPagedQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res
        .status(400)
        .json({ message: "Invalid query", issues: parsed.error.flatten() });
      return;
    }

    const page = parsed.data.page ?? 1;
    const limit = parsed.data.limit ?? 10;
    const q = parsed.data.q?.trim();
    const department = parsed.data.department?.trim();
    const status = parsed.data.status;

    const filter: Record<string, unknown> = { sessionId: req.sessionId };

    if (q) {
      filter.$or = [
        { firstName: { $regex: q, $options: "i" } },
        { lastName: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ];
    }
    if (department) {
      filter.department = { $regex: department, $options: "i" };
    }
    if (status) {
      filter.employmentStatus = status;
    }

    const total = await employeeModel.countDocuments(filter);
    const items = await employeeModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  },

  getById: async (req: AuthedRequest, res: Response) => {
    const role = req.auth!.role;
    const requestedId = req.params.id;

    if (role === "employee") {
      const ownId = req.auth!.employeeId;
      if (!ownId || ownId !== requestedId) {
        res.status(403).json({ message: "Forbidden" });
        return;
      }
    }

    const employee = await employeeModel.findOne({
      _id: requestedId,
      sessionId: req.sessionId,
    });
    if (!employee) {
      res.status(404).json({ message: "Employee not found" });
      return;
    }

    res.json(employee);
  },

  create: async (req: AuthedRequest, res: Response) => {
    const parsed = employeeCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ message: "Invalid request", issues: parsed.error.flatten() });
      return;
    }

    const data: Record<string, unknown> = {
      ...parsed.data,
      sessionId: req.sessionId,
      expiresAt: getExpiresAt(),
      email: parsed.data.email.toLowerCase(),
      startDate: new Date(parsed.data.startDate),
    };
    if (typeof parsed.data.lastDay === "string")
      data.lastDay = new Date(parsed.data.lastDay);

    const status = parsed.data.employmentStatus;
    if (status === "terminated" || status === "resigned") data.isActive = false;
    if (status === "active") {
      data.isActive = true;
      data.separationReason = undefined;
      data.lastDay = undefined;
    }

    const employee = await employeeModel.create(data);

    await activityService.log({
      auth: req.auth!,
      sessionId: req.sessionId,
      action: "employee_created",
      targetType: "employee",
      targetId: String(employee._id),
      summary: `Employee created: ${employee.firstName} ${employee.lastName}`,
      metadata: {
        department: employee.department,
        title: employee.title,
        employmentStatus: employee.employmentStatus,
      },
    });

    res.status(201).json(employee);
  },

  update: async (req: AuthedRequest, res: Response) => {
    const before = await employeeModel.findOne({
      _id: req.params.id,
      sessionId: req.sessionId,
    });

    const parsed = employeeUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ message: "Invalid request", issues: parsed.error.flatten() });
      return;
    }

    const update: Record<string, unknown> = { ...parsed.data };
    if (typeof parsed.data.email === "string")
      update.email = parsed.data.email.toLowerCase();
    if (typeof parsed.data.startDate === "string")
      update.startDate = new Date(parsed.data.startDate);
    if (typeof parsed.data.lastDay === "string")
      update.lastDay = new Date(parsed.data.lastDay);

    const status = parsed.data.employmentStatus;
    if (status === "active") {
      update.isActive = true;
      update.separationReason = undefined;
      update.lastDay = undefined;
    }
    if (status === "terminated" || status === "resigned") {
      update.isActive = false;
    }

    const employee = await employeeModel.findOneAndUpdate(
      { _id: req.params.id, sessionId: req.sessionId },
      update,
      { new: true },
    );
    if (!employee) {
      res.status(404).json({ message: "Employee not found" });
      return;
    }

    const beforeStatus = before?.employmentStatus;
    const afterStatus = employee.employmentStatus;
    if (beforeStatus && beforeStatus !== afterStatus) {
      await activityService.log({
        auth: req.auth!,
        sessionId: req.sessionId,
        action:
          afterStatus === "terminated"
            ? "employee_terminated"
            : "employee_status_changed",
        targetType: "employee",
        targetId: String(employee._id),
        summary: `Employee status changed: ${employee.firstName} ${employee.lastName} → ${afterStatus}`,
        metadata: {
          from: beforeStatus,
          to: afterStatus,
          lastDay: employee.lastDay,
          separationReason: employee.separationReason,
        },
      });
    }

    res.json(employee);
  },

  remove: async (req: AuthedRequest, res: Response) => {
    const employee = await employeeModel.findOneAndDelete({
      _id: req.params.id,
      sessionId: req.sessionId,
    });
    if (!employee) {
      res.status(404).json({ message: "Employee not found" });
      return;
    }

    res.status(204).send();
  },
};
