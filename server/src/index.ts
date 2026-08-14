import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { connectDb } from "./config/db.js";
import { authRoutes } from "./routes/authRoutes.js";
import { employeeRoutes } from "./routes/employeeRoutes.js";
import { leaveRoutes } from "./routes/leaveRoutes.js";
import { activityRoutes } from "./routes/activityRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";
import { sessionMiddleware } from "./middleware/sessionMiddleware.js";
import type { Request, Response } from "express";

const app = express();

app.set("trust proxy", 1);

app.disable("x-powered-by");

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (origin === env.clientOrigin) {
        callback(null, true);
        return;
      }

      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

app.get("/health", (req: Request, res: Response) => {
  void req;
  res.json({ ok: true });
});

app.use(sessionMiddleware);

app.use("/auth", authRoutes);
app.use("/employees", employeeRoutes);
app.use("/leave", leaveRoutes);
app.use("/activity", activityRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const start = async () => {
  await connectDb();
  app.listen(env.port, () => {
    console.log(`API listening on http://localhost:${env.port}`);
  });
};

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
