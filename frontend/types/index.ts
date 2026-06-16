export type Role = "ADMIN" | "INSTRUCTOR" | "STUDENT" | "MANAGER";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  createdAt?: string;
}

export interface Course {
  _id: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl?: string;
  category?: string;
  status: "draft" | "published";
  instructorId: { _id: string; name: string; email?: string } | string;
  createdAt?: string;
}

export interface Lesson {
  _id: string;
  moduleId: string;
  title: string;
  youtubeUrl: string;
  youtubeVideoId: string;
  description?: string;
  notes?: string;
  duration?: string;
  order: number;
  isPreview: boolean;
}

export interface Module {
  _id: string;
  courseId: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface Progress {
  total: number;
  completed: number;
  percent: number;
}

export interface Enrollment {
  _id: string;
  status: "active" | "completed";
  enrolledAt: string;
}

export interface MyCourse {
  enrollment: Enrollment;
  course: Course;
  progress: Progress;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer?: string;
}

export interface Quiz {
  _id: string;
  courseId: string;
  title: string;
  questions: QuizQuestion[];
}

export interface Certificate {
  _id: string;
  certificateUrl: string;
  issuedAt: string;
  courseId: { _id: string; title: string; slug: string; thumbnailUrl?: string };
}
