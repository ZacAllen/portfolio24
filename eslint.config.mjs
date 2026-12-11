import next from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier";

const config = [
  {
    ignores: [
      ".next/**",
      "out/**",
      "build/**",
      "node_modules/**",
      "next-env.d.ts",
      "test-results/**",
      "playwright-report/**",
      "blob-report/**",
      ".lighthouseci/**",
    ],
  },

  ...next,

  // Must stay last: switches off stylistic rules that would fight Prettier.
  prettier,
];

export default config;
