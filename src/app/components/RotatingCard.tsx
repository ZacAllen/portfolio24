"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * Flips between two faces on a timer.
 *
 * The front face stays in normal flow so it establishes the container's size;
 * the back is laid over it with `inset-0`. That is what replaces the
 * ResizeObserver in Landing, which used to measure the front card and feed
 * width/height into the back as props.
 */
interface RotatingCardProps {
  /** Pool the back face draws a random title/subtitle from on each flip. */
  cardBackText: { title: string; subtitle: string }[];
  setCardBackTitle: (title: string) => void;
  setCardBackSubtitle: (subtitle: string) => void;
  frontCardComponent: ReactNode;
  backCardComponent: ReactNode;
}

const RotatingCard = ({
  cardBackText,
  setCardBackTitle,
  setCardBackSubtitle,
  frontCardComponent,
  backCardComponent,
}: RotatingCardProps) => {
  /*
   * Under prefers-reduced-motion the card simply rests on its front face.
   * MotionConfig's reducedMotion="user" would only make each flip instant,
   * which is worse: an abrupt face swap every 14 seconds. Only the animate
   * prop changes, never the markup, so this can't cause a hydration mismatch.
   */
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      animate={reduceMotion ? { rotateY: 0 } : { rotateY: [0, 180, 180, 0] }}
      transition={{
        duration: 4,
        repeat: Infinity,
        delay: 5, // Initial delay before first animation
        times: [0, 0.25, 1.75, 2], // Controls timing of each keyframe
        repeatDelay: 10,
      }}
      onUpdate={(latest) => {
        // Swap the back text while it is hidden, at the end of a full rotation.
        if (latest.rotateY === 0) {
          const index = Math.floor(Math.random() * cardBackText.length);
          setCardBackTitle(cardBackText[index].title);
          setCardBackSubtitle(cardBackText[index].subtitle);
        }
      }}
      style={{ transformStyle: "preserve-3d", perspective: 1000 }}
      className="relative origin-center"
    >
      <div className="backface-hidden transform-[translateZ(1px)]">{frontCardComponent}</div>
      <div className="absolute inset-0 backface-hidden transform-[rotateY(180deg)_translateZ(1px)]">
        {backCardComponent}
      </div>
    </motion.div>
  );
};

export default RotatingCard;
