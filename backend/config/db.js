import mongoose from "mongoose";
import "dotenv/config";

const DEFAULT_LOCAL_URI = "mongodb://127.0.0.1:27017/onemind-ai";
const PLACEHOLDER_URI =
  "mongodb+srv://user:password@cluster0.mongodb.net/onemind-ai?retryWrites=true&w=majority";

const mongoUri =
  process.env.MONGODB_URI &&
  process.env.MONGODB_URI !== PLACEHOLDER_URI
    ? process.env.MONGODB_URI
    : process.env.MONGODB_URI_LOCAL || DEFAULT_LOCAL_URI;

export async function connectDB() {
  try {
    console.log("======================================");
    console.log("PORT:", process.env.PORT);
    console.log("Mongo URI:", mongoUri);
    console.log("======================================");

    mongoose.set("strictQuery", false);

    await mongoose.connect(mongoUri);

    console.log("✅ MongoDB Connected");
  } catch (err) {
    console.error("❌ MongoDB Connection Failed");
    console.error(err);
    process.exit(1);
  }
}