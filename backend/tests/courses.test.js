"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const app_1 = require("../src/app");
const VIDEO = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
const reg = (role, email) => (0, supertest_1.default)(app_1.app)
    .post("/api/auth/register")
    .send({ name: "User " + role, email, password: "secret1", role });
describe("courses + learning flow", () => {
    it("instructor builds course/module/lesson; student enrolls, completes, progresses", async () => {
        const inst = await reg("INSTRUCTOR", "inst@ex.com");
        const instTok = inst.body.data.token;
        const stud = await reg("STUDENT", "stud@ex.com");
        const studTok = stud.body.data.token;
        // create course
        const courseRes = await (0, supertest_1.default)(app_1.app)
            .post("/api/courses")
            .set("Authorization", `Bearer ${instTok}`)
            .send({ title: "TS Mastery", description: "Learn TS" });
        expect(courseRes.status).toBe(201);
        const courseId = courseRes.body.data.course._id;
        expect(courseRes.body.data.course.status).toBe("draft");
        // add module
        const modRes = await (0, supertest_1.default)(app_1.app)
            .post(`/api/courses/${courseId}/modules`)
            .set("Authorization", `Bearer ${instTok}`)
            .send({ title: "Basics" });
        expect(modRes.status).toBe(201);
        const moduleId = modRes.body.data.module._id;
        // add lesson (youtube id extracted)
        const lesRes = await (0, supertest_1.default)(app_1.app)
            .post(`/api/modules/${moduleId}/lessons`)
            .set("Authorization", `Bearer ${instTok}`)
            .send({ title: "Intro", youtubeUrl: VIDEO });
        expect(lesRes.status).toBe(201);
        expect(lesRes.body.data.lesson.youtubeVideoId).toBe("dQw4w9WgXcQ");
        const lessonId = lesRes.body.data.lesson._id;
        // publish
        const pub = await (0, supertest_1.default)(app_1.app)
            .post(`/api/courses/${courseId}/publish`)
            .set("Authorization", `Bearer ${instTok}`);
        expect(pub.body.data.course.status).toBe("published");
        // student sees published in list
        const list = await (0, supertest_1.default)(app_1.app)
            .get("/api/courses")
            .set("Authorization", `Bearer ${studTok}`);
        expect(list.body.data.courses.length).toBe(1);
        // student enrolls
        const enr = await (0, supertest_1.default)(app_1.app)
            .post(`/api/courses/${courseId}/enroll`)
            .set("Authorization", `Bearer ${studTok}`);
        expect(enr.status).toBe(201);
        // student completes the only lesson -> 100%
        const comp = await (0, supertest_1.default)(app_1.app)
            .post("/api/progress/complete")
            .set("Authorization", `Bearer ${studTok}`)
            .send({ courseId, lessonId });
        expect(comp.status).toBe(200);
        expect(comp.body.data.progress.percent).toBe(100);
        // my-courses reflects completion
        const mine = await (0, supertest_1.default)(app_1.app)
            .get("/api/my-courses")
            .set("Authorization", `Bearer ${studTok}`);
        expect(mine.body.data.courses[0].progress.percent).toBe(100);
    });
    it("blocks non-owner instructor from editing another's course", async () => {
        const a = await reg("INSTRUCTOR", "a@ex.com");
        const b = await reg("INSTRUCTOR", "b@ex.com");
        const courseRes = await (0, supertest_1.default)(app_1.app)
            .post("/api/courses")
            .set("Authorization", `Bearer ${a.body.data.token}`)
            .send({ title: "Owned by A" });
        const courseId = courseRes.body.data.course._id;
        const res = await (0, supertest_1.default)(app_1.app)
            .patch(`/api/courses/${courseId}`)
            .set("Authorization", `Bearer ${b.body.data.token}`)
            .send({ title: "Hijack" });
        expect(res.status).toBe(403);
    });
    it("rejects student creating a course (role guard)", async () => {
        const s = await reg("STUDENT", "s2@ex.com");
        const res = await (0, supertest_1.default)(app_1.app)
            .post("/api/courses")
            .set("Authorization", `Bearer ${s.body.data.token}`)
            .send({ title: "Nope course" });
        expect(res.status).toBe(403);
    });
    it("rejects invalid youtube url", async () => {
        const i = await reg("INSTRUCTOR", "i2@ex.com");
        const tok = i.body.data.token;
        const c = await (0, supertest_1.default)(app_1.app)
            .post("/api/courses")
            .set("Authorization", `Bearer ${tok}`)
            .send({ title: "Course X" });
        const m = await (0, supertest_1.default)(app_1.app)
            .post(`/api/courses/${c.body.data.course._id}/modules`)
            .set("Authorization", `Bearer ${tok}`)
            .send({ title: "Mod" });
        const res = await (0, supertest_1.default)(app_1.app)
            .post(`/api/modules/${m.body.data.module._id}/lessons`)
            .set("Authorization", `Bearer ${tok}`)
            .send({ title: "Bad", youtubeUrl: "https://example.com/not-youtube" });
        expect(res.status).toBe(400);
    });
});
