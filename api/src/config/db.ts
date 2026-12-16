
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const uri = process.env.MONGODB_URI as string;

const client = new MongoClient(uri);

export const connectDB = async () => {
  try {
    await client.connect();

    console.log("MongoDB connected successfully!");

    return client.db("vitalBloodDB");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};
