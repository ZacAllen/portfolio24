"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCards, Navigation, Pagination, A11y } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import MCard from "../components/MCard";
import ProjectModal from "../components/ProjectModal";
import { projects, type Project } from "@/utils/helpers/projectsConfig";
import { useIsMobile } from "@/lib/viewport-context";

import github from "../../../public/assets/img/github.png";

const footerIcons = [github];

/*
 * Resting position of each fanned card, in viewport units.
 *
 * These replace five near-identical nth-child blocks whose emotion keyframes
 * derived vw/vh from hardcoded 1920x1080 constants; the values below are those
 * results, so the layout is unchanged but no longer assumes a screen size.
 *
 * The center card sits at the base translate(-50%, -50%). Its original entry
 * passed `null` for rotation, producing `rotate(null)` — an invalid transform
 * that the browser dropped, so its intended offset never actually applied.
 * This preserves what rendered rather than the apparent intent.
 */
const fanLayout = [
  { rotate: 30, x: "10.42vw", y: "-24.07vh", z: 5 },
  { rotate: 15, x: "1.56vw", y: "-23.15vh", z: 4 },
  { rotate: 0, x: "-50%", y: "-50%", z: 3 },
  { rotate: -15, x: "-16.41vw", y: "-31.48vh", z: 2 },
  { rotate: -30, x: "-23.96vw", y: "-40.74vh", z: 1 },
];

const Projects = () => {
  /*
   * The one place that still branches in JS rather than CSS. Swiper measures
   * its slides on init, so mounting it inside a `display:none` container gives
   * every slide zero width and it does not recover without a manual update().
   * Rendering both trees would also double-mount five cards.
   *
   * SSR renders the desktop branch so the cards are in the static HTML. They
   * ship at opacity 0 via Motion's initial variant, so a mobile client swaps
   * to the carousel before anything is visible.
   */
  const isMobile = useIsMobile();
  const [currentCard, setCurrentCard] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const renderCard = (proj: Project) => (
    <div onClick={() => setModalOpen(true)}>
      <MCard
        setCurrentCard={setCurrentCard}
        isGroup
        title={proj.name}
        image={proj.image}
        type={proj.typeline}
        bgClass={proj.bgClass}
        description={proj.shortDesc}
        footerIcons={footerIcons}
        footerText={proj.footerText}
      />
    </div>
  );

  return (
    <>
      <ProjectModal open={modalOpen} setOpen={setModalOpen} projectName={currentCard} />

      <h2 id="projects" className="font-display text-[4rem] leading-[0.75] text-fg">
        Projects
      </h2>

      <div className="flex h-[48rem] max-w-screen items-baseline md:items-center">
        {isMobile ? (
          <div className="projects-swiper mt-8 w-full">
            {/*
             * Sized to the card (MCard caps at 345px) so slide and card are the
             * same width; Swiper's own `.swiper { margin: auto }` then centers
             * it. That stylesheet is unlayered, so it beats Tailwind's layered
             * utilities: margin classes here are ignored, and overflow needs `!`.
             *
             * The nudge targets .swiper-wrapper (the slides) rather than the
             * Swiper itself, so the pagination, its sibling, stays centered.
             * Tailwind's translate-x uses the `translate` property, which
             * composes with any `transform` Swiper writes instead of fighting it.
             */}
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
          </div>
        ) : (
          <motion.div
            className="relative mb-48 z-10 flex w-full items-center justify-center gap-2.5"
            initial="hidden"
            whileInView="shown"
            /* Replaces useInView + a triggerAnim state flag. */
            viewport={{ once: true }}
          >
            {projects.map((proj, index) => {
              const { rotate, x, y, z } = fanLayout[index];
              return (
                /*
                 * The resting zIndex is inline, and inline styles beat
                 * classes, so the hover override needs `!` (important). It must
                 * live here on the outer layer: z-index makes this element its
                 * own stacking context, so nothing set on a descendant can
                 * raise the card above its siblings.
                 */
                <motion.div
                  key={proj.name}
                  style={{ zIndex: z }}
                  className="absolute top-1/2 left-1/2 max-w-[calc(22%-20px)] cursor-pointer hover:z-99!"
                  variants={{
                    hidden: { opacity: 0, rotate: 0 },
                    shown: { opacity: 1, rotate },
                  }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <motion.div
                    variants={{
                      hidden: { x: "-50%", y: "0%" },
                      shown: { x, y },
                    }}
                    transition={{ duration: 0.2, }}
                    whileHover={{ scale: 1.1 }}
                  >
                    {renderCard(proj)}
                  </motion.div>
                </motion.div>
              );
            })}
            <p className="absolute top-88 font-display text-[2.5rem] text-fg [-webkit-text-stroke:1px_navy]">
              {currentCard}
            </p>
          </motion.div>
        )}
      </div>
    </>
  );
};

export default Projects;
