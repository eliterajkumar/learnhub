import { Schema, model, Document, Types } from "mongoose";

export type CourseStatus = "draft" | "published";

export interface ICourse extends Document {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl?: string;
  category?: string;
  instructorId: Types.ObjectId;
  status: CourseStatus;
}

const courseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: "" },
    thumbnailUrl: { type: String },
    category: { type: String },
    instructorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
  },
  { timestamps: true }
);

export const Course = model<ICourse>("Course", courseSchema);

export const slugify = (title: string): string =>
  `${title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")}-${Math.random().toString(36).slice(2, 7)}`;
