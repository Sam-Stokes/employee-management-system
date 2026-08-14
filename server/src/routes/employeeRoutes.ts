import { Router } from "express";
import { employeeController } from "../controllers/employeeController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

export const employeeRoutes = Router();

employeeRoutes.use(requireAuth);

employeeRoutes.get("/", employeeController.list);
employeeRoutes.get("/paged", employeeController.listPaged);
employeeRoutes.get("/:id", employeeController.getById);

employeeRoutes.post(
  "/",
  requireRole(["admin", "hr"]),
  employeeController.create,
);
employeeRoutes.put(
  "/:id",
  requireRole(["admin", "hr"]),
  employeeController.update,
);
employeeRoutes.delete(
  "/:id",
  requireRole(["admin"]),
  employeeController.remove,
);
