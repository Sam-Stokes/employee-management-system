import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import type { MongoMemoryServer } from "mongodb-memory-server";
import { startTestDb, stopTestDb } from "./testDb.js";
import { app } from "../src/app.js";

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await startTestDb();
});

afterAll(async () => {
  await stopTestDb(mongod);
});

const loginAs = async (
  agent: ReturnType<typeof request.agent>,
  email: string,
) => {
  const res = await agent
    .post("/auth/login")
    .send({ email, password: "Password123!" });
  return res.body.token as string;
};

describe("leave management", () => {
  it("lets an employee request leave, and it shows up as pending", async () => {
    const agent = request.agent(app);
    const token = await loginAs(agent, "employee1@ems.dev");

    const created = await agent
      .post("/leave")
      .set("Authorization", `Bearer ${token}`)
      .send({
        startDate: "2026-09-01",
        endDate: "2026-09-03",
        reason: "Trip",
      });
    expect(created.status).toBe(201);
    expect(created.body.status).toBe("pending");
  });

  it("blocks admin/hr from requesting leave on the employee-only endpoint", async () => {
    const agent = request.agent(app);
    const token = await loginAs(agent, "admin@ems.dev");

    const res = await agent
      .post("/leave")
      .set("Authorization", `Bearer ${token}`)
      .send({ startDate: "2026-09-01", endDate: "2026-09-03", reason: "x" });
    expect(res.status).toBe(403);
  });

  it("blocks an employee from deciding leave requests", async () => {
    const employeeAgent = request.agent(app);
    const employeeToken = await loginAs(employeeAgent, "employee1@ems.dev");

    const created = await employeeAgent
      .post("/leave")
      .set("Authorization", `Bearer ${employeeToken}`)
      .send({
        startDate: "2026-09-01",
        endDate: "2026-09-03",
        reason: "Trip",
      });

    const decideAttempt = await employeeAgent
      .put(`/leave/${created.body._id}`)
      .set("Authorization", `Bearer ${employeeToken}`)
      .send({ status: "approved" });
    expect(decideAttempt.status).toBe(403);
  });

  it("lets hr approve a pending leave request and logs the decision", async () => {
    const employeeAgent = request.agent(app);
    const employeeToken = await loginAs(employeeAgent, "employee1@ems.dev");

    const created = await employeeAgent
      .post("/leave")
      .set("Authorization", `Bearer ${employeeToken}`)
      .send({
        startDate: "2026-09-01",
        endDate: "2026-09-03",
        reason: "Trip",
      });

    const hrToken = await loginAs(employeeAgent, "hr@ems.dev");

    const decided = await employeeAgent
      .put(`/leave/${created.body._id}`)
      .set("Authorization", `Bearer ${hrToken}`)
      .send({ status: "approved" });
    expect(decided.status).toBe(200);
    expect(decided.body.status).toBe("approved");

    const activity = await employeeAgent
      .get("/activity")
      .set("Authorization", `Bearer ${hrToken}`);
    expect(
      activity.body.some((a: { action: string }) => a.action === "leave_decided"),
    ).toBe(true);
  });

  it("only shows an employee their own leave requests", async () => {
    const agent = request.agent(app);
    const token = await loginAs(agent, "employee1@ems.dev");

    const res = await agent
      .get("/leave")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    for (const leave of res.body) {
      expect(leave.employeeId.email).toBe("employee1@ems.dev");
    }
  });
});
