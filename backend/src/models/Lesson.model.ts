import { Schema, model, Document, Types } from "mongoose";

export interface ILesson extends Document {
  _id: Types.ObjectId;
  moduleId: Types.ObjectId;
  title: string;
  youtubeUrl: string;
  youtubeVideoId: string;
  description?: string;
  notes?: string;
  duration?: string;
  order: number;
  isPreview: boolean;
}

const lessonSchema = new Schema<ILesson>(
  {
    moduleId: { type: Schema.Types.ObjectId, ref: "Module", required: true, index: true },
    title: { type: String, required: true, trim: true },
    youtubeUrl: { type: String, required: true },
    youtubeVideoId: { type: String, required: true },
    description: { type: String },
    notes: { type: String },
    duration: { type: String },
    order: { type: Number, default: 0 },
    isPreview: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Lesson = model<ILesson>("Lesson", lessonSchema);
