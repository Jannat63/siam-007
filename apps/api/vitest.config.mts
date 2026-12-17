import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/tests/**/*.test.ts"],
    // Integration tests share one database, so files run one after another
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 30_000,
    env: {
      NODE_ENV: "test",
      // Always a dedicated database: the tests empty its tables
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://siam:siam@127.0.0.1:5432/siamsamin_test",
      JWT_SECRET: "test-only-secret-test-only-secret-1234",
      WEB_ORIGIN: "http://localhost:3100",
      ADMIN_EMAIL: "admin@test.local",
      ADMIN_PASSWORD: "test-password-123456",
      UPLOAD_DIR: join(tmpdir(), "siam-api-test-uploads"),
      SMTP_HOST: "",
      TRUST_PROXY_HOPS: "1",
      WEB_INTERNAL_URL: "http://127.0.0.1:39517",
      REVALIDATE_SECRET: "test-revalidate-secret-123",
    },
  },
});
