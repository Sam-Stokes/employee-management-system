import type { Response } from "express";
import { z } from "zod";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { leaveModel } from "../models/leaveModel.js";
import { activityService } from "../services/activityService.js";

const createLeaveSchema = z.object({
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  reason: z.string().min(1),
});

const decideLeaveSchema = z.object({
  status: z.enum(["approved", "rejected"]),
});

export const leaveController = {
  list: async (req: AuthedRequest, res: Response) => {
    const role = req.auth!.role;

    if (role === "employee") {
      const employeeId = req.auth!.employeeId;
      if (!employeeId) {
        res.status(403).json({ message: "No employee profile linked" });
        return;
      }

      const leaves = await leaveModel
        .find({ employeeId })
        .sort({ createdAt: -1 })
        .populate("employeeId");

      res.json(leaves);
      return;
    }

    const leaves = await leaveModel
      .find()
      .sort({ createdAt: -1 })
      .populate("employeeId");
    res.json(leaves);
  },

  create: async (req: AuthedRequest, res: Response) => {
    const role = req.auth!.role;
    if (role !== "employee") {
      res.status(403).json({ message: "Only employees can request leave" });
      return;
    }

    const employeeId = req.auth!.employeeId;
    if (!employeeId) {
      res.status(403).json({ message: "No employee profile linked" });
      return;
    }

    const parsed = createLeaveSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ message: "Invalid request", issues: parsed.error.flatten() });
      return;
    }

    const leave = await leaveModel.create({
      employeeId,
      requestedByUserId: req.auth!.sub,
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
      reason: parsed.data.reason,
      status: "pending",
    });

    await activityService.log({
      auth: req.auth!,
      action: "leave_requested",
      targetType: "leave",
      targetId: String(leave._id),
      summary: "Leave requested",
      metadata: {
        startDate: leave.startDate,
        endDate: leave.endDate,
        reason: leave.reason,
      },
    });

    res.status(201).json(leave);
  },

  decide: async (req: AuthedRequest, res: Response) => {
    const role = req.auth!.role;
    if (role !== "admin" && role !== "hr") {
      res.status(403).json({ message: "Forbidden" });
      return;
    }

    const parsed = decideLeaveSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ message: "Invalid request", issues: parsed.error.flatten() });
      return;
    }

    const leave = await leaveModel.findById(req.params.id);
    if (!leave) {
      res.status(404).json({ message: "Leave not found" });
      return;
    }

    leave.status = parsed.data.status;
    leave.decisionByUserId = req.auth!.sub as never;
    leave.decisionAt = new Date();
    await leave.save();

    await activityService.log({
      auth: req.auth!,
      action: "leave_decided",
      targetType: "leave",
      targetId: String(leave._id),
      summary: `Leave ${leave.status}`,
      metadata: {
        status: leave.status,
        employeeId: leave.employeeId,
        decisionAt: leave.decisionAt,
      },
    });

    res.json(leave);
  },
};
