import dotenv from "dotenv";
dotenv.config();

const rawMongoUri = process.env.MONGO_URI?.trim();
const maskedMongoUri = rawMongoUri
  ? rawMongoUri.replace(/:\/\/[^:]+:[^@]+@/, "://<username>:***@")
  : undefined;

if (rawMongoUri && process.env.NODE_ENV !== "test") {
  console.log(`Loaded MongoDB URI: ${maskedMongoUri}`);
}

export const ENV = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: process.env.PORT || 5000,
  MONGO_URI: rawMongoUri,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  COOKIE_EXPIRES_DAYS: Number(process.env.COOKIE_EXPIRES_DAYS || 7),
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
};
