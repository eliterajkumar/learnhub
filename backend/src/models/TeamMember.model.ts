import { Schema, model, Document, Types } from "mongoose";

export interface ITeamMember extends Document {
  _id: Types.ObjectId;
  organizationId: Types.ObjectId;
  userId: Types.ObjectId;
  role: string;
}

const teamMemberSchema = new Schema<ITeamMember>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, default: "member" },
  },
  { timestamps: true }
);

teamMemberSchema.index({ organizationId: 1, userId: 1 }, { unique: true });

export const TeamMember = model<ITeamMember>("TeamMember", teamMemberSchema);
