"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const app_1 = require("../src/app");
const VIDEO = "https://youtu.be/dQw4w9WgXcQ";
const reg = (role, email) => (0, supertest_1.default)(app_1.app)
    .post("/api/auth/register")
    .send({ name: "U " + role, email, password: "secret1", role });
const auth = (t) => ({ Authorization: `Bearer ${t}` });
describe("phase2: users, quiz, certificate, org, reports", () => {
    it("admin lists users, updates role, gets report", async () => {
        const admin = await reg("ADMIN", "adm@ex.com");
        const aTok = admin.body.data.token;
        const stud = await reg("STUDENT", "p2stud@ex.com");
        const studId = stud.body.data.user._id ?? stud.body.data.user.id;
        const list = await (0, supertest_1.default)(app_1.app).get("/api/users").set(auth(aTok));
        expect(list.status).toBe(200);
        expect(list.body.data.users.length).toBeGreaterThanOrEqual(2);
        const roleRes = await (0, supertest_1.default)(app_1.app)
            .patch(`/api/users/${studId}/role`)
            .set(auth(aTok))
            .send({ role: "INSTRUCTOR" });
        expect(roleRes.status).toBe(200);
        expect(roleRes.body.data.user.role).toBe("INSTRUCTOR");
        const rep = await (0, supertest_1.default)(app_1.app).get("/api/reports/admin").set(auth(aTok));
        expect(rep.status).toBe(200);
        expect(rep.body.data.users.total).toBeGreaterThanOrEqual(2);
    });
    it("non-admin blocked from user list", async () => {
        const s = await reg("STUDENT", "blk@ex.com");
        const res = await (0, supertest_1.default)(app_1.app).get("/api/users").set(auth(s.body.data.token));
        expect(res.status).toBe(403);
    });
    it("quiz: create (instructor), student gets stripped, submits and scores", async () => {
        const inst = await reg("INSTRUCTOR", "qinst@ex.com");
        const iTok = inst.body.data.token;
        const stud = await reg("STUDENT", "qstud@ex.com");
        const sTok = stud.body.data.token;
        const course = await (0, supertest_1.default)(app_1.app)
            .post("/api/courses")
            .set(auth(iTok))
            .send({ title: "Quiz Course" });
        const courseId = course.body.data.course._id;
        const quiz = await (0, supertest_1.default)(app_1.app)
            .post(`/api/courses/${courseId}/quizzes`)
            .set(auth(iTok))
            .send({
            title: "Q1",
            questions: [
                { question: "2+2?", options: ["3", "4"], correctAnswer: "4" },
                { question: "Sky?", options: ["blue", "green"], correctAnswer: "blue" },
            ],
        });
        expect(quiz.status).toBe(201);
        const quizId = quiz.body.data.quiz._id;
        // student listing has no correctAnswer
        const studList = await (0, supertest_1.default)(app_1.app)
            .get(`/api/courses/${courseId}/quizzes`)
            .set(auth(sTok));
        expect(studList.body.data.quizzes[0].questions[0].correctAnswer).toBeUndefined();
        const submit = await (0, supertest_1.default)(app_1.app)
            .post(`/api/quizzes/${quizId}/submit`)
            .set(auth(sTok))
            .send({ answers: ["4", "green"] });
        expect(submit.status).toBe(200);
        expect(submit.body.data.score).toBe(50);
    });
    it("certificate requires 100% completion", async () => {
        const inst = await reg("INSTRUCTOR", "cinst@ex.com");
        const iTok = inst.body.data.token;
        const stud = await reg("STUDENT", "cstud@ex.com");
        const sTok = stud.body.data.token;
        const course = await (0, supertest_1.default)(app_1.app)
            .post("/api/courses")
            .set(auth(iTok))
            .send({ title: "Cert Course" });
        const courseId = course.body.data.course._id;
        const mod = await (0, supertest_1.default)(app_1.app)
            .post(`/api/courses/${courseId}/modules`)
            .set(auth(iTok))
            .send({ title: "Mod" });
        const lesson = await (0, supertest_1.default)(app_1.app)
            .post(`/api/modules/${mod.body.data.module._id}/lessons`)
            .set(auth(iTok))
            .send({ title: "Lesson", youtubeUrl: VIDEO });
        await (0, supertest_1.default)(app_1.app).post(`/api/courses/${courseId}/enroll`).set(auth(sTok));
        // before completion -> 400
        const tooEarly = await (0, supertest_1.default)(app_1.app)
            .post(`/api/courses/${courseId}/certificate`)
            .set(auth(sTok));
        expect(tooEarly.status).toBe(400);
        // complete, then issue
        await (0, supertest_1.default)(app_1.app)
            .post("/api/progress/complete")
            .set(auth(sTok))
            .send({ courseId, lessonId: lesson.body.data.lesson._id });
        const cert = await (0, supertest_1.default)(app_1.app)
            .post(`/api/courses/${courseId}/certificate`)
            .set(auth(sTok));
        expect(cert.status).toBe(201);
        const list = await (0, supertest_1.default)(app_1.app).get("/api/certificates").set(auth(sTok));
        expect(list.body.data.certificates.length).toBe(1);
    });
    it("manager creates org, adds member, assigns course, gets report", async () => {
        const mgr = await reg("MANAGER", "mgr@ex.com");
        const mTok = mgr.body.data.token;
        await reg("STUDENT", "member@ex.com");
        const inst = await reg("INSTRUCTOR", "minst@ex.com");
        const course = await (0, supertest_1.default)(app_1.app)
            .post("/api/courses")
            .set(auth(inst.body.data.token))
            .send({ title: "Org Course" });
        const org = await (0, supertest_1.default)(app_1.app)
            .post("/api/organizations")
            .set(auth(mTok))
            .send({ name: "Acme" });
        expect(org.status).toBe(201);
        const member = await (0, supertest_1.default)(app_1.app)
            .post("/api/organizations/members")
            .set(auth(mTok))
            .send({ email: "member@ex.com" });
        expect(member.status).toBe(201);
        const assign = await (0, supertest_1.default)(app_1.app)
            .post("/api/organizations/assign-course")
            .set(auth(mTok))
            .send({ courseId: course.body.data.course._id });
        expect(assign.status).toBe(201);
        const rep = await (0, supertest_1.default)(app_1.app).get("/api/reports/manager").set(auth(mTok));
        expect(rep.status).toBe(200);
        expect(rep.body.data.teamSize).toBe(1);
        expect(rep.body.data.assignedCourses).toBe(1);
    });
});
