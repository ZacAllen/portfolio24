"use client";

import type { ReactNode } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCards, Navigation, Pagination, A11y } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import type { Project } from "@/utils/helpers/projectsConfig";

/**
 * The mobile project carousel. Its own module so Projects can load it with
 * React.lazy: Swiper and its stylesheets stay out of the home page's initial
 * bundle (and out of its render-blocking CSS) until the section nears the
 * viewport on a phone.
 */
interface ProjectsCarouselProps {
  projects: Project[];
  renderCard: (proj: Project) => ReactNode;
}

const ProjectsCarousel = ({ projects, renderCard }: ProjectsCarouselProps) => (
  /*
   * Sized to the card (MCard caps at 345px) so slide and card are the same
   * width; Swiper's own `.swiper { margin: auto }` then centers it. That
   * stylesheet is unlayered, so it beats Tailwind's layered utilities: margin
   * classes here are ignored, and overflow needs `!`.
   *
   * The nudge targets .swiper-wrapper (the slides) rather than the Swiper
   * itself, so the pagination, its sibling, stays centered. Tailwind's
   * translate-x uses the `translate` property, which composes with any
   * `transform` Swiper writes instead of fighting it.
   */
  <Swiper
    effect="cards"
    cardsEffect={{ slideShadows: false }}
    pagination
    grabCursor
    modules={[EffectCards, Navigation, Pagination, A11y]}
    className="w-full max-w-[345px] overflow-visible! [&_.swiper-wrapper]:translate-x-10"
  >
    {projects.map((proj) => (
      <SwiperSlide key={proj.name}>{renderCard(proj)}</SwiperSlide>
    ))}
  </Swiper>
);

export default ProjectsCarousel;
