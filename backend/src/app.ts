import express from "express";
import cors from "cors";
import { env } from "./config/env";
import authRoutes from "./routes/auth.routes";
import { notFound, errorHandler } from "./middlewares/error.middleware";

export const app = express();
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json());

app.get("/api/health", (_req, res) =>
  res.json({ success: true, data: { status: "ok" } })
);
app.use("/api/auth", authRoutes);

app.use(notFound);
app.use(errorHandler);
