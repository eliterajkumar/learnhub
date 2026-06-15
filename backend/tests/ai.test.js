"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const app_1 = require("../src/app");
const reg = (email) => (0, supertest_1.default)(app_1.app)
    .post("/api/auth/register")
    .send({ name: "AI User", email, password: "secret1" });
describe("ai (env-gated)", () => {
    it("reports disabled when no ANTHROPIC_API_KEY", async () => {
        const u = await reg("ai@ex.com");
        const res = await (0, supertest_1.default)(app_1.app)
            .get("/api/ai/status")
            .set("Authorization", `Bearer ${u.body.data.token}`);
        expect(res.status).toBe(200);
        expect(res.body.data.enabled).toBe(false);
    });
    it("returns 503 for tutor when disabled", async () => {
        const u = await reg("ai2@ex.com");
        const res = await (0, supertest_1.default)(app_1.app)
            .post("/api/ai/tutor")
            .set("Authorization", `Bearer ${u.body.data.token}`)
            .send({ question: "What is a closure?" });
        expect(res.status).toBe(503);
    });
    it("requires auth", async () => {
        const res = await (0, supertest_1.default)(app_1.app).get("/api/ai/status");
        expect(res.status).toBe(401);
    });
});
