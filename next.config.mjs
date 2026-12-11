/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    resolveAlias: {
      /*
       * `motion/react` is a thin wrapper, `export * from "framer-motion"`,
       * but it also reads `fm.motion` at module top level (a workaround for
       * a Turbopack OOM, per the comment in motion/dist/es/react.mjs). That
       * read pins the full `motion` component, and with it every feature
       * (projection, drag, the JS animation engine, ~130 KB), into any
       * bundle that imports anything from `motion/react`. It defeated
       * LazyMotion entirely. Resolving the specifier straight to
       * framer-motion, whose index re-exports cleanly, gives the identical
       * API and lets the feature bundle load async as intended.
       *
       * framer-motion is motion's own dependency (same version, hoisted).
       * Remove this alias once motion/react tree-shakes on its own.
       */
      "motion/react": "framer-motion",
    },
  },
};

export default nextConfig;
