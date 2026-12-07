import { defineConfig } from 'vitest/config';
import dotenv from 'dotenv';
import { readFileSync } from 'node:fs';

const testEnv = dotenv.parse(readFileSync('.env.test'));

if (!testEnv.DATABASE_URL?.endsWith('/locacar_test')) {
  throw new Error('DATABASE_URL de .env.test doit pointer vers locacar_test');
}

export default defineConfig({
  test: {
    env: testEnv,
    fileParallelism: false,
  },
});