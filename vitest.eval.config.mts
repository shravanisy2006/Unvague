import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Runs the business-template evaluation (npm run eval:templates). Not part of npm test.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["eval/**/*.eval.ts"] },
});
