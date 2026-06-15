import request from "supertest";
import { app } from "../src/app";

const reg = (email: string) =>
  request(app)
    .post("/api/auth/register")
    .send({ name: "AI User", email, password: "secret1" });

describe("ai (env-gated)", () => {
  it("reports disabled when no ANTHROPIC_API_KEY", async () => {
    const u = await reg("ai@ex.com");
    const res = await request(app)
      .get("/api/ai/status")
      .set("Authorization", `Bearer ${u.body.data.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.enabled).toBe(false);
  });

  it("returns 503 for tutor when disabled", async () => {
    const u = await reg("ai2@ex.com");
    const res = await request(app)
      .post("/api/ai/tutor")
      .set("Authorization", `Bearer ${u.body.data.token}`)
      .send({ question: "What is a closure?" });
    expect(res.status).toBe(503);
  });

  it("requires auth", async () => {
    const res = await request(app).get("/api/ai/status");
    expect(res.status).toBe(401);
  });
});
