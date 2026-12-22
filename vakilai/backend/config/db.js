import { logError } from "../utils/safeLog.js";
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "vakilai",
    });

    console.log("MongoDB connected");
  } catch (error) {
    logError("MongoDB connection failed", error);
    process.exit(1);
  }
};

export default connectDB;
