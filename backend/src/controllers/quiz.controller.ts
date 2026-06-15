import { Request, Response } from "express";
import { z } from "zod";
import { Quiz } from "../models/Quiz.model";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { getCourseOr404, assertCourseOwner } from "../utils/ownership";

export const createQuizSchema = z.object({
  title: z.string().min(2, "title too short"),
  lessonId: z.string().optional(),
  questions: z
    .array(
      z.object({
        question: z.string().min(1),
        options: z.array(z.string()).min(2, "need >=2 options"),
        correctAnswer: z.string().min(1),
      })
    )
    .min(1, "need >=1 question"),
});

export const submitQuizSchema = z.object({
  answers: z.array(z.string()),
});

/** POST /api/courses/:courseId/quizzes (instructor/admin owner) */
export const createQuiz = asyncHandler(async (req: Request, res: Response) => {
  const course = await getCourseOr404(String(req.params.courseId));
  assertCourseOwner(course, req.user!);
  const body = req.body as z.infer<typeof createQuizSchema>;
  const quiz = await Quiz.create({ ...body, courseId: course._id });
  res.status(201).json({ success: true, data: { quiz } });
});

/** GET /api/courses/:courseId/quizzes — list (correctAnswer stripped for students) */
export const listQuizzes = asyncHandler(async (req: Request, res: Response) => {
  const quizzes = await Quiz.find({ courseId: String(req.params.courseId) }).lean();
  const isStaff = req.user!.role === "ADMIN" || req.user!.role === "INSTRUCTOR";
  const data = isStaff
    ? quizzes
    : quizzes.map((q) => ({
        ...q,
        questions: q.questions.map(({ correctAnswer, ...rest }) => rest),
      }));
  res.json({ success: true, data: { quizzes: data } });
});

/** POST /api/quizzes/:id/submit (student) — grade answers */
export const submitQuiz = asyncHandler(async (req: Request, res: Response) => {
  const quiz = await Quiz.findById(String(req.params.id));
  if (!quiz) throw new ApiError(404, "Quiz not found");
  const { answers } = req.body as z.infer<typeof submitQuizSchema>;
  let correct = 0;
  quiz.questions.forEach((q, i) => {
    if (answers[i] === q.correctAnswer) correct += 1;
  });
  const total = quiz.questions.length;
  const score = total === 0 ? 0 : Math.round((correct / total) * 100);
  res.json({ success: true, data: { score, correct, total, passed: score >= 70 } });
});
