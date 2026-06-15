import { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler } from "../utils/asyncHandler";
import { askClaude, aiEnabled } from "../utils/anthropic";

export const tutorSchema = z.object({
  question: z.string().min(1, "question required"),
  context: z.string().optional(),
});
export const summarySchema = z.object({ text: z.string().min(1, "text required") });
export const notesSchema = z.object({ text: z.string().min(1, "text required") });
export const learningPathSchema = z.object({
  goal: z.string().min(1, "goal required"),
  level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
});

/** GET /api/ai/status — whether AI features are enabled */
export const aiStatus = asyncHandler(async (_req: Request, res: Response) => {
  res.json({ success: true, data: { enabled: aiEnabled() } });
});

/** POST /api/ai/tutor */
export const tutor = asyncHandler(async (req: Request, res: Response) => {
  const { question, context } = req.body as z.infer<typeof tutorSchema>;
  const answer = await askClaude(
    "You are a friendly, concise programming tutor for an online learning platform. Explain clearly with short examples. Keep answers focused.",
    context ? `Lesson context:\n${context}\n\nStudent question: ${question}` : question
  );
  res.json({ success: true, data: { answer } });
});

/** POST /api/ai/summary */
export const summary = asyncHandler(async (req: Request, res: Response) => {
  const { text } = req.body as z.infer<typeof summarySchema>;
  const result = await askClaude(
    "Summarize lesson transcripts into 3-5 crisp bullet points a student can review quickly.",
    text
  );
  res.json({ success: true, data: { summary: result } });
});

/** POST /api/ai/notes */
export const notes = asyncHandler(async (req: Request, res: Response) => {
  const { text } = req.body as z.infer<typeof notesSchema>;
  const result = await askClaude(
    "Turn the lesson content into clean study notes: headings, key points, and a short 'remember this' callout. Use markdown.",
    text
  );
  res.json({ success: true, data: { notes: result } });
});

/** POST /api/ai/learning-path */
export const learningPath = asyncHandler(async (req: Request, res: Response) => {
  const { goal, level } = req.body as z.infer<typeof learningPathSchema>;
  const result = await askClaude(
    "You design personalized learning paths. Output an ordered list of 5-8 steps (topic + one-line why) tailored to the learner's goal and level. Use markdown.",
    `Goal: ${goal}\nLevel: ${level ?? "beginner"}`
  );
  res.json({ success: true, data: { path: result } });
});
