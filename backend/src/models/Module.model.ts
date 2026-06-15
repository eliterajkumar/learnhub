import { Schema, model, Document, Types } from "mongoose";

export interface IModule extends Document {
  _id: Types.ObjectId;
  courseId: Types.ObjectId;
  title: string;
  order: number;
}

const moduleSchema = new Schema<IModule>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    title: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Module = model<IModule>("Module", moduleSchema);
