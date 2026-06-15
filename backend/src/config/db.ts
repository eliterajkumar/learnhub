import mongoose from "mongoose";

export const connectDB = async (uri: string) => {
  await mongoose.connect(uri);
  return mongoose.connection;
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
};
