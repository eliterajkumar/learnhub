import { app } from "./app";
import { env } from "./config/env";
import { connectDB } from "./config/db";

const start = async () => {
  await connectDB(env.MONGO_URI);
  app.listen(env.PORT, () => console.log(`API on http://localhost:${env.PORT}`));
};

start().catch((e) => {
  console.error("Failed to start:", e);
  process.exit(1);
});
