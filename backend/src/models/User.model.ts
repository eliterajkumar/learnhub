import { Schema, model, Document, Types } from "mongoose";
import bcrypt from "bcryptjs";

export type Role = "ADMIN" | "INSTRUCTOR" | "STUDENT" | "MANAGER";

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  avatarUrl?: string;
  comparePassword(plain: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["ADMIN", "INSTRUCTOR", "STUDENT", "MANAGER"],
      default: "STUDENT",
    },
    avatarUrl: { type: String },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function (plain: string) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    const r = ret as unknown as Record<string, unknown>;
    delete r.passwordHash;
    delete r.__v;
    return r;
  },
});

export const User = model<IUser>("User", userSchema);
export const hashPassword = (plain: string) => bcrypt.hash(plain, 10);
