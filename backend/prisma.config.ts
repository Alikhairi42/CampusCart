import dotenv from "dotenv";
import path from "node:path";
import { defineConfig, env } from "prisma/config";

// Qra .env li kayn f nfs l-dossier (backend)
dotenv.config(); 

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url:
      process.env.DOCKER === "true"
        ? env("DATABASE_URL")
        : env("DIRECT_URL"),
  },
});
