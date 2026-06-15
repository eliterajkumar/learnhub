import { Schema, model, Document, Types } from "mongoose";

export interface ICourseAssignment extends Document {
  _id: Types.ObjectId;
  organizationId: Types.ObjectId;
  courseId: Types.ObjectId;
  assignedBy: Types.ObjectId;
}

const courseAssignmentSchema = new Schema<ICourseAssignment>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    assignedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

courseAssignmentSchema.index({ organizationId: 1, courseId: 1 }, { unique: true });

export const CourseAssignment = model<ICourseAssignment>(
  "CourseAssignment",
  courseAssignmentSchema
);
