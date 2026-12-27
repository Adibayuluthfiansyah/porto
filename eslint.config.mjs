import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["app/api/og/**/*.tsx"],
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
  {
    rules: {
      "@next/next/no-page-custom-font": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "exploration/**",
    "cache/**",
    ".build-local/**",
    "coverage/**",
    "test-results/**",
    "playwright-report/**",
    "blob-report/**",
    "playwright/.cache/**",
    ".agents/**",
    ".aws/**",
    ".claude/**",
    ".codex/**",
    ".context/**",
    ".gstack/**",
    "agent/skills/**",
  ]),
]);

export default eslintConfig;
