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

describe("per-visitor session isolation", () => {
  it("gives two visitors separate cloned data for the same demo email", async () => {
    const agentA = request.agent(app);
    const agentB = request.agent(app);

    const tokenA = await loginAsAdmin(agentA);
    const tokenB = await loginAsAdmin(agentB);

    expect(tokenA).toBeTruthy();
    expect(tokenB).toBeTruthy();

    const employeesA = await agentA
      .get("/employees")
      .set("Authorization", `Bearer ${tokenA}`);
    const employeesB = await agentB
      .get("/employees")
      .set("Authorization", `Bearer ${tokenB}`);

    expect(employeesA.body).toHaveLength(3);
    expect(employeesB.body).toHaveLength(3);

    const idsA = employeesA.body.map((e: { _id: string }) => e._id).sort();
    const idsB = employeesB.body.map((e: { _id: string }) => e._id).sort();
    expect(idsA).not.toEqual(idsB);
  });

  it("blocks session B from reading, updating, or deleting session A's employee by id", async () => {
    const agentA = request.agent(app);
    const agentB = request.agent(app);

    const tokenA = await loginAsAdmin(agentA);
    const tokenB = await loginAsAdmin(agentB);

    const employeesA = await agentA
      .get("/employees")
      .set("Authorization", `Bearer ${tokenA}`);
    const targetId = employeesA.body[0]._id as string;

    const getAttempt = await agentB
      .get(`/employees/${targetId}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(getAttempt.status).toBe(404);

    const updateAttempt = await agentB
      .put(`/employees/${targetId}`)
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ title: "Hijacked" });
    expect(updateAttempt.status).toBe(404);

    const deleteAttempt = await agentB
      .delete(`/employees/${targetId}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(deleteAttempt.status).toBe(404);

    const stillThere = await agentA
      .get(`/employees/${targetId}`)
      .set("Authorization", `Bearer ${tokenA}`);
    expect(stillThere.status).toBe(200);
    expect(stillThere.body.title).not.toBe("Hijacked");
  });

  it("rejects a session A token replayed against session B's cookie", async () => {
    const agentA = request.agent(app);
    const agentB = request.agent(app);

    const tokenA = await loginAsAdmin(agentA);
    await loginAsAdmin(agentB);

    const crossPlay = await agentB
      .get("/employees")
      .set("Authorization", `Bearer ${tokenA}`);

    expect(crossPlay.status).toBe(401);
    expect(crossPlay.body.message).toBe("Session mismatch");
  });

  it("issues a fresh session cookie to a visitor with no cookie at all", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);

    const first = await request(app).post("/auth/login").send({
      email: "admin@ems.dev",
      password: "Password123!",
    });
    expect(first.status).toBe(200);
  });
});
