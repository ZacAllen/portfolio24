"use client";

import type { ReactNode } from "react";
import { LazyMotion, MotionConfig } from "motion/react";

/*
 * Every animated element uses Motion's lightweight `m` component, and the
 * animation/gesture/layout features arrive here as a separate async chunk.
 * Before this the full `motion` component (and useAnimate) put ~140 KB of
 * Motion on the critical path of every route, parsed and evaluated before
 * hydration; on a throttled phone that was the largest library cost left.
 *
 * Nothing animates before hydration anyway, and the chunk is requested as
 * soon as this module runs, so animations start at effectively the same time.
 *
 * `strict` makes a stray `motion.*` throw instead of silently pulling the
 * full bundle back in.
 */
const loadFeatures = () => import("@/lib/motion-features").then((mod) => mod.default);

const MotionProvider = ({ children }: { children: ReactNode }) => (
  /*
   * "user" makes every Motion animation honor prefers-reduced-motion:
   * transforms and layout animations jump to their end state, while opacity
   * still fades. RotatingCard's perpetual flip is a transform, but it also
   * needs to stop repeating, so it checks useReducedMotion() itself.
   */
  <MotionConfig reducedMotion="user">
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  </MotionConfig>
);

export default MotionProvider;
