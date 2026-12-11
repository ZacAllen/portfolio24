"use client";

import type { ReactNode } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

/**
 * The auto-scrolling strip in the tools section. Lives in its own module so
 * Tools can load it with React.lazy: Swiper, its CSS, and its init work stay
 * out of the page's initial bundle and only arrive as the section nears the
 * viewport. Until then Tools renders a static row laid out to match.
 */
export interface MarqueeSlide {
  key: string;
  content: ReactNode;
}

interface ToolsMarqueeProps {
  slides: MarqueeSlide[];
  /** slidesPerView at md and up. */
  desktopSlides: number;
  reverse: boolean;
  reduceMotion: boolean;
  className: string;
  slideClassName: string;
}

const ToolsMarquee = ({
  slides,
  desktopSlides,
  reverse,
  reduceMotion,
  className,
  slideClassName,
}: ToolsMarqueeProps) => (
  <Swiper
    // Swiper reads `autoplay` once at init, so remount when the preference
    // resolves rather than relying on a live update.
    key={reduceMotion ? "static" : "autoplay"}
    className={className}
    freeMode
    direction="horizontal"
    modules={[Autoplay]}
    // Swiper's own breakpoints, so this no longer needs a JS media query.
    breakpoints={{ 0: { slidesPerView: 3 }, 768: { slidesPerView: desktopSlides } }}
    // Off under prefers-reduced-motion: the strip stays swipeable but never
    // moves on its own.
    autoplay={reduceMotion ? false : { delay: 0, reverseDirection: reverse, disableOnInteraction: false }}
    speed={1800}
    loop
  >
    {slides.map(({ key, content }) => (
      <SwiperSlide key={key} className={slideClassName}>
        {content}
      </SwiperSlide>
    ))}
  </Swiper>
);

export default ToolsMarquee;
