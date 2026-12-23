import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'json-summary', 'html'],
      reportsDirectory: 'coverage',
      include: ['packages/core/src/**/*.ts'],
      exclude: [
        'packages/core/src/**/index.ts',
        'packages/core/src/types/**',
        'packages/core/src/version.ts',
        // HTTP adapter layer: exercised end-to-end by scripts/e2e/run.mjs
        // (29 steps over the real servers), not by unit/integration metrics.
        'packages/core/src/server/api-routes.ts',
      ],
      thresholds: {
        statements: 70,
        lines: 70,
        functions: 55,
        branches: 55,
      },
    },
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'node',
          include: ['tests/unit/**/*.test.ts'],
        },
      },
      {
        test: {
          name: 'integration',
          environment: 'node',
          include: ['tests/integration/**/*.test.ts'],
          globalSetup: ['tests/integration/global-setup.ts'],
          setupFiles: ['tests/integration/setup.ts'],
          testTimeout: 60_000,
          // Database state is shared: run integration files sequentially.
          fileParallelism: false,
          pool: 'forks',
          poolOptions: { forks: { singleFork: true } },
        },
      },
    ],
  },
})
