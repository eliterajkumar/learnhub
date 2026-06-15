"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const app_1 = require("../src/app");
describe("auth", () => {
    it("registers a user and returns token", async () => {
        const res = await (0, supertest_1.default)(app_1.app).post("/api/auth/register").send({
            name: "Test User",
            email: "t@example.com",
            password: "secret1",
        });
        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.token).toBeTruthy();
        expect(res.body.data.user.passwordHash).toBeUndefined();
        expect(res.body.data.user.role).toBe("STUDENT");
    });
    it("rejects duplicate email", async () => {
        const body = { name: "Ann", email: "dup@example.com", password: "secret1" };
        await (0, supertest_1.default)(app_1.app).post("/api/auth/register").send(body);
        const res = await (0, supertest_1.default)(app_1.app).post("/api/auth/register").send(body);
        expect(res.status).toBe(409);
    });
    it("rejects invalid body", async () => {
        const res = await (0, supertest_1.default)(app_1.app).post("/api/auth/register").send({ email: "x" });
        expect(res.status).toBe(400);
    });
    it("logs in and fetches me", async () => {
        await (0, supertest_1.default)(app_1.app).post("/api/auth/register").send({
            name: "Login User",
            email: "l@example.com",
            password: "secret1",
        });
        const login = await (0, supertest_1.default)(app_1.app).post("/api/auth/login").send({
            email: "l@example.com",
            password: "secret1",
        });
        expect(login.status).toBe(200);
        const token = login.body.data.token;
        const me = await (0, supertest_1.default)(app_1.app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${token}`);
        expect(me.status).toBe(200);
        expect(me.body.data.user.email).toBe("l@example.com");
    });
    it("rejects me without token", async () => {
        const res = await (0, supertest_1.default)(app_1.app).get("/api/auth/me");
        expect(res.status).toBe(401);
    });
});
