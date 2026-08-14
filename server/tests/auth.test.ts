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

describe("auth", () => {
  it("rejects an unknown email", async () => {
    const agent = request.agent(app);
    const res = await agent
      .post("/auth/login")
      .send({ email: "nobody@ems.dev", password: "Password123!" });
    expect(res.status).toBe(401);
  });

  it("rejects a wrong password for a real seeded account", async () => {
    const agent = request.agent(app);
    const res = await agent
      .post("/auth/login")
      .send({ email: "admin@ems.dev", password: "wrong-password" });
    expect(res.status).toBe(401);
  });

  it("logs in each of the three seeded roles", async () => {
    for (const email of ["admin@ems.dev", "hr@ems.dev", "employee1@ems.dev"]) {
      const agent = request.agent(app);
      const res = await agent
        .post("/auth/login")
        .send({ email, password: "Password123!" });
      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe(email);
    }
  });

  it("rejects requests with no Authorization header", async () => {
    const res = await request(app).get("/employees");
    expect(res.status).toBe(401);
  });
});

describe("role-based access", () => {
  const loginAs = async (
    agent: ReturnType<typeof request.agent>,
    email: string,
  ) => {
    const res = await agent
      .post("/auth/login")
      .send({ email, password: "Password123!" });
    return res.body.token as string;
  };

  it("blocks an employee from the paged employee list", async () => {
    const agent = request.agent(app);
    const token = await loginAs(agent, "employee1@ems.dev");

    const res = await agent
      .get("/employees/paged")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it("only returns the employee's own record on the plain list endpoint", async () => {
    const agent = request.agent(app);
    const token = await loginAs(agent, "employee1@ems.dev");

    const res = await agent
      .get("/employees")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].email).toBe("employee1@ems.dev");
  });

  it("lets admin and hr see the full employee list", async () => {
    for (const email of ["admin@ems.dev", "hr@ems.dev"]) {
      const agent = request.agent(app);
      const token = await loginAs(agent, email);

      const res = await agent
        .get("/employees")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(3);
    }
  });

  it("blocks hr from deleting an employee (admin only)", async () => {
    const agent = request.agent(app);
    const token = await loginAs(agent, "hr@ems.dev");

    const list = await agent
      .get("/employees")
      .set("Authorization", `Bearer ${token}`);
    const targetId = list.body[0]._id as string;

    const res = await agent
      .delete(`/employees/${targetId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});
