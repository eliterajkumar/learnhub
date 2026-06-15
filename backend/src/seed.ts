/**
 * Seed script — wipes and repopulates the database with demo data.
 * Run with: npm run seed   (requires a running local mongod)
 */
import { connectDB, disconnectDB } from "./config/db";
import { env } from "./config/env";
import { User, hashPassword } from "./models/User.model";
import { Course, slugify } from "./models/Course.model";
import { Module } from "./models/Module.model";
import { Lesson } from "./models/Lesson.model";
import { Enrollment } from "./models/Enrollment.model";
import { Progress } from "./models/Progress.model";
import { Quiz } from "./models/Quiz.model";
import { Organization } from "./models/Organization.model";
import { TeamMember } from "./models/TeamMember.model";
import { CourseAssignment } from "./models/CourseAssignment.model";
import { extractYoutubeId } from "./utils/extractYoutubeId";

const PASSWORD = "password123";

const seed = async () => {
  await connectDB(env.MONGO_URI);
  console.log("Connected. Wiping collections...");

  await Promise.all([
    User.deleteMany({}),
    Course.deleteMany({}),
    Module.deleteMany({}),
    Lesson.deleteMany({}),
    Enrollment.deleteMany({}),
    Progress.deleteMany({}),
    Quiz.deleteMany({}),
    Organization.deleteMany({}),
    TeamMember.deleteMany({}),
    CourseAssignment.deleteMany({}),
  ]);

  const passwordHash = await hashPassword(PASSWORD);
  const [admin, instructor, student, manager] = await User.create([
    { name: "Admin User", email: "admin@lms.test", passwordHash, role: "ADMIN" },
    { name: "Ivy Instructor", email: "instructor@lms.test", passwordHash, role: "INSTRUCTOR" },
    { name: "Sam Student", email: "student@lms.test", passwordHash, role: "STUDENT" },
    { name: "Mona Manager", email: "manager@lms.test", passwordHash, role: "MANAGER" },
  ]);

  // Sample course owned by the instructor
  const course = await Course.create({
    title: "Modern Web Development with TypeScript",
    slug: slugify("Modern Web Development with TypeScript"),
    description:
      "Build full-stack apps with TypeScript, React, and Node. From fundamentals to deployment.",
    category: "Web Development",
    thumbnailUrl: "https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?w=800",
    instructorId: instructor._id,
    status: "published",
  });

  const modulesData = [
    {
      title: "Getting Started",
      lessons: [
        { title: "Course Intro & Setup", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", preview: true, duration: "6:12" },
        { title: "TypeScript Basics", url: "https://youtu.be/BwuLxPH8IDs", duration: "14:03" },
      ],
    },
    {
      title: "Building the Backend",
      lessons: [
        { title: "Express + TypeScript", url: "https://www.youtube.com/watch?v=qy8PxD3alWw", duration: "21:40" },
        { title: "MongoDB & Mongoose", url: "https://youtu.be/-PdjUx9JZ2E", duration: "18:55" },
      ],
    },
    {
      title: "Frontend with React",
      lessons: [
        { title: "React Fundamentals", url: "https://www.youtube.com/watch?v=Tn6-PIqc4UM", duration: "27:10" },
        { title: "Calling the API", url: "https://youtu.be/00lxm_doFYw", duration: "16:22" },
      ],
    },
  ];

  const allLessonIds: string[] = [];
  for (let m = 0; m < modulesData.length; m++) {
    const md = modulesData[m];
    const mod = await Module.create({ courseId: course._id, title: md.title, order: m });
    for (let l = 0; l < md.lessons.length; l++) {
      const ld = md.lessons[l];
      const lesson = await Lesson.create({
        moduleId: mod._id,
        title: ld.title,
        youtubeUrl: ld.url,
        youtubeVideoId: extractYoutubeId(ld.url),
        duration: ld.duration,
        order: l,
        isPreview: Boolean((ld as { preview?: boolean }).preview),
      });
      allLessonIds.push(lesson._id.toString());
    }
  }

  // Quiz on the course
  await Quiz.create({
    courseId: course._id,
    title: "TypeScript Basics Quiz",
    questions: [
      {
        question: "Which keyword declares a type alias in TypeScript?",
        options: ["interface", "type", "alias", "typedef"],
        correctAnswer: "type",
      },
      {
        question: "What does 'strict' mode enable?",
        options: ["Faster builds", "Stricter type checks", "Smaller output", "Auto formatting"],
        correctAnswer: "Stricter type checks",
      },
    ],
  });

  // Student enrolled and partway through (first 2 lessons complete)
  await Enrollment.create({ userId: student._id, courseId: course._id, status: "active" });
  for (const lessonId of allLessonIds.slice(0, 2)) {
    await Progress.create({
      userId: student._id,
      courseId: course._id,
      lessonId,
      completed: true,
      completedAt: new Date(),
    });
  }

  // Manager org with the student as a team member + course assigned
  const org = await Organization.create({ name: "Acme Corp Learning", ownerId: manager._id });
  await TeamMember.create({ organizationId: org._id, userId: student._id });
  await CourseAssignment.create({
    organizationId: org._id,
    courseId: course._id,
    assignedBy: manager._id,
  });

  console.log("\nSeed complete. Test logins (password: " + PASSWORD + "):");
  console.log("  ADMIN      admin@lms.test");
  console.log("  INSTRUCTOR instructor@lms.test");
  console.log("  STUDENT    student@lms.test");
  console.log("  MANAGER    manager@lms.test");

  await disconnectDB();
  process.exit(0);
};

seed().catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});
