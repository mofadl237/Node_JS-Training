import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "unit",
          include: ["tests/unit/**/*.test.ts"],
          environment: "node",
          testTimeout: 30000,
          hookTimeout: 30000,
        },
      },
      {
        test: {
          name: "integration",
          include: ["tests/integration/**/*.test.ts"],
          environment: "node",
          testTimeout: 30000,
          hookTimeout: 30000,
          // Integration files share one PostgreSQL database and a small
          // connection pool; running them one file at a time keeps them
          // isolated while unit files still run in parallel.
          fileParallelism: false,
        },
      },
    ],
  },
});
