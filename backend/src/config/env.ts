import dotenv from "dotenv";
dotenv.config();

export const env = {
  PORT: Number(process.env.PORT ?? 5000),
  MONGO_URI: process.env.MONGO_URI ?? "mongodb://127.0.0.1:27017/role_based_lms",
  JWT_SECRET: process.env.JWT_SECRET ?? "dev_secret_change_me",
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? "http://localhost:3000",
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY ?? "",
};
