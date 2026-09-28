const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  js.configs.recommended,
  {
    languageOptions: {
      sourceType: "commonjs",
      globals: {
        ...globals.node,
      },
    },
    rules: {
      "no-unused-vars": "warn",
    },
  },
    {
      files: ["tests/**/*.js", "src/__tests__/**/*.js"],
      languageOptions: {
        sourceType: "commonjs",
        globals: { ...globals.node, ...globals.jest },
      },
    },

  {
    ignores: ["node_modules/", "prisma/migrations/"],
  },
];
