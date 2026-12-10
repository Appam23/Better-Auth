import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { getDatabase, getMongoClient } from "./database.js";

export function createAuth() {
  const clientOrigin = process.env.CLIENT_URL || "http://localhost:4322";

  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    basePath: "/api/auth",
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins: [clientOrigin],
    database: mongodbAdapter(getDatabase(), { client: getMongoClient() }),
    emailAndPassword: {
      enabled: true
    }
  });
}
