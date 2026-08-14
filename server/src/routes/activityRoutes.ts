import { Router } from "express";
import { activityController } from "../controllers/activityController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

export const activityRoutes = Router();

activityRoutes.use(requireAuth);

activityRoutes.get("/", activityController.list);
