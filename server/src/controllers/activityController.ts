import type { Response } from "express";
import type { AuthedRequest } from "../middleware/authMiddleware.js";
import { activityModel } from "../models/activityModel.js";

export const activityController = {
  list: async (req: AuthedRequest, res: Response) => {
    const role = req.auth!.role;
    if (role !== "admin" && role !== "hr") {
      res.status(403).json({ message: "Forbidden" });
      return;
    }

    const limitRaw = req.query.limit;
    const limit =
      typeof limitRaw === "string" ? Math.min(Number(limitRaw) || 50, 200) : 50;

    const items = await activityModel
      .find({ sessionId: req.sessionId })
      .sort({ createdAt: -1 })
      .limit(limit);
    res.json(items);
  },
};
