import next from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier";

const config = [
  { ignores: [".next/**", "out/**", "build/**", "node_modules/**", "next-env.d.ts"] },

  ...next,

  {
    name: "modernization/deferred",
    rules: {
      // Downgraded, not disabled. Each of these is a known finding with an
      // owning phase in docs/MODERNIZATION.md; keeping them at `warn` means
      // `npm run lint` stays exit-0 so genuinely NEW errors are visible.
      // Delete each line as its phase lands — none should survive Phase 3.

      // 19x MUI styled() declared inside render bodies. -> Phase 2 (de-MUI).
      "react-hooks/static-components": "warn",

      // 3x: ProjectModal derives state in an effect, contact/page + Projects
      // set state on mount. -> Phase 2 (derive) and Phase 3 (MarginContext,
      // whileInView).
      "react-hooks/set-state-in-effect": "warn",
    },
  },

  // Must stay last: switches off stylistic rules that would fight Prettier.
  prettier,
];

export default config;
