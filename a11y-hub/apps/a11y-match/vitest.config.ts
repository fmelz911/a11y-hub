import { defineConfig } from 'vitest/config';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomBytes } from 'node:crypto';

export default defineConfig({
  test: {
    env: {
      DATABASE_PATH: join(tmpdir(), `a11y-match-test-${randomBytes(8).toString('hex')}.sqlite`),
      JWT_SECRET: 'test-secret-min-32-chars-long!!!!!!!!!!',
      REVIEWER_SECRET: 'reviewer-123',
    },
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'text-summary', 'html', 'lcov'],
      reportsDirectory: join(__dirname, 'coverage'),
      exclude: ['node_modules/**', 'dist/**', '**/*.config.*', 'tests/**', 'src/server.ts'],
      // NFR-007: Ziel mind. 80 % — Thresholds aktiv (CI schlägt bei Unterschreitung fehl)
      thresholds: { lines: 80, functions: 80, branches: 50, statements: 80 },
    },
  },
  resolve: {
    alias: {
      '@': join(__dirname, 'src'),
    },
  },
});
