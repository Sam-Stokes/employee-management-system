import type { AuthTokenPayload } from "./jwtService.js";
import { activityModel, type ActivityAction } from "../models/activityModel.js";
import { getExpiresAt } from "../utils/sessionTtl.js";

type LogActivityInput = {
  auth: AuthTokenPayload;
  sessionId: string;
  action: ActivityAction;
  targetType: "employee" | "leave";
  targetId: string;
  summary: string;
  metadata?: Record<string, unknown>;
};

export const activityService = {
  log: async (input: LogActivityInput) => {
    await activityModel.create({
      sessionId: input.sessionId,
      expiresAt: getExpiresAt(),
      action: input.action,
      actorUserId: input.auth.sub,
      actorRole: input.auth.role,
      targetType: input.targetType,
      targetId: input.targetId,
      summary: input.summary,
      metadata: input.metadata,
    });
  },
};
