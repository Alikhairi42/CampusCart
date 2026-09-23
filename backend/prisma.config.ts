import dotenv from "dotenv";
import path from "node:path";
import { defineConfig, env } from "prisma/config";

// Explicitly load the root .env file from one directory up
dotenv.config({ path: path.resolve(__dirname, "../.env") });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});