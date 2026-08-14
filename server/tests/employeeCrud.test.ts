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

const loginAsAdmin = async (agent: ReturnType<typeof request.agent>) => {
  const res = await agent
    .post("/auth/login")
    .send({ email: "admin@ems.dev", password: "Password123!" });
  return res.body.token as string;
};

describe("employee CRUD", () => {
  it("creates an employee and logs an activity entry", async () => {
    const agent = request.agent(app);
    const token = await loginAsAdmin(agent);

    const created = await agent
      .post("/employees")
      .set("Authorization", `Bearer ${token}`)
      .send({
        firstName: "New",
        lastName: "Hire",
        email: "new.hire@ems.dev",
        department: "Engineering",
        title: "Intern",
        startDate: "2026-01-01",
      });
    expect(created.status).toBe(201);
    expect(created.body.email).toBe("new.hire@ems.dev");

    const activity = await agent
      .get("/activity")
      .set("Authorization", `Bearer ${token}`);
    expect(
      activity.body.some(
        (a: { action: string }) => a.action === "employee_created",
      ),
    ).toBe(true);
  });

  it("updates an employee's status and logs the transition", async () => {
    const agent = request.agent(app);
    const token = await loginAsAdmin(agent);

    const list = await agent
      .get("/employees")
      .set("Authorization", `Bearer ${token}`);
    const target = list.body[0];

    const updated = await agent
      .put(`/employees/${target._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        employmentStatus: "terminated",
        lastDay: "2026-02-01",
        separationReason: "Role eliminated",
      });
    expect(updated.status).toBe(200);
    expect(updated.body.employmentStatus).toBe("terminated");
    expect(updated.body.isActive).toBe(false);

    const activity = await agent
      .get("/activity")
      .set("Authorization", `Bearer ${token}`);
    expect(
      activity.body.some(
        (a: { action: string }) => a.action === "employee_terminated",
      ),
    ).toBe(true);
  });

  it("404s updating or deleting an employee id that doesn't exist", async () => {
    const agent = request.agent(app);
    const token = await loginAsAdmin(agent);
    const fakeId = "0".repeat(24);

    const updated = await agent
      .put(`/employees/${fakeId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Ghost" });
    expect(updated.status).toBe(404);

    const deleted = await agent
      .delete(`/employees/${fakeId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(deleted.status).toBe(404);
  });

  it("deletes an employee as admin", async () => {
    const agent = request.agent(app);
    const token = await loginAsAdmin(agent);

    const list = await agent
      .get("/employees")
      .set("Authorization", `Bearer ${token}`);
    const target = list.body[0];

    const deleted = await agent
      .delete(`/employees/${target._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(deleted.status).toBe(204);

    const after = await agent
      .get(`/employees/${target._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(after.status).toBe(404);
  });
});
