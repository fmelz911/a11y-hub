import { defineConfig } from 'vitest/config';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomBytes } from 'node:crypto';

export default defineConfig({
  test: {
    env: {
      DATABASE_PATH: join(tmpdir(), `identity-test-${randomBytes(8).toString('hex')}.sqlite`),
      JWT_SECRET: 'test-secret-min-32-chars-long!!!!!!!!!!',
    },
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'text-summary', 'html', 'lcov'],
      reportsDirectory: join(__dirname, 'coverage'),
      exclude: ['node_modules/**', 'dist/**', '**/*.config.*', '**/*.d.ts'],
    },
  },
});
