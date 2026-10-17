// require("dotenv").config();
const dotenv = require("dotenv");
dotenv.config();
const { defineConfig, env } = require("prisma/config");

// dotenv.config(); 

module.exports = defineConfig({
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