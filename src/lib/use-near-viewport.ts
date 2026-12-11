"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Becomes true once the element comes within `rootMargin` of the viewport,
 * and stays true. Used to defer below-the-fold widgets (the Swiper carousels)
 * until someone is about to see them, so their code isn't downloaded, parsed,
 * and initialized during page load.
 *
 * The default margin is tuned to the home page: on a 412x823 phone (the
 * Lighthouse mobile viewport) the first marquee starts ~480px below the fold,
 * so 300px never fires on load but still mounts it ahead of a scrolling user.
 */
export const useNearViewport = <T extends Element>(rootMargin = "300px 0px") => {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setNear(true);
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [near, rootMargin]);

  return [ref, near] as const;
};
