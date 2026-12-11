"use client";

import { lazy, Suspense, useState } from "react";
import { m } from "motion/react";
import MCard from "../components/MCard";
import ProjectModal from "../components/ProjectModal";
import { projects, type Project } from "@/utils/helpers/projectsConfig";
import { useIsMobile } from "@/lib/viewport-context";
import { useNearViewport } from "@/lib/use-near-viewport";

import github from "../../../public/assets/img/github.png";

const footerIcons = [github];

/* Mobile only, and deferred until the section nears the viewport. */
const ProjectsCarousel = lazy(() => import("./ProjectsCarousel"));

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

const fanClass = "relative mb-48 z-10 flex w-full items-center justify-center gap-2.5";
/*
 * The resting zIndex is inline, and inline styles beat classes, so the hover
 * override needs `!` (important). It must live on the outer layer: z-index
 * makes that element its own stacking context, so nothing set on a
 * descendant can raise the card above its siblings.
 */
const fanCardClass = "absolute top-1/2 left-1/2 max-w-[calc(22%-20px)] cursor-pointer hover:z-99!";
const captionClass = "absolute top-88 font-display text-[2.5rem] text-fg [-webkit-text-stroke:1px_navy]";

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
   *
   * The carousel itself waits until the section is near the viewport (it is
   * well below the fold on a phone). Until then the container holds an empty
   * box: the fixed-height parent keeps the layout identical either way.
   */
  const isMobile = useIsMobile();
  const [nearRef, nearViewport] = useNearViewport<HTMLDivElement>();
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

      <div ref={nearRef} className="flex h-[48rem] max-w-screen items-baseline md:items-center">
        {isMobile ? (
          <div className="projects-swiper mt-8 w-full">
            {nearViewport && (
              <Suspense>
                <ProjectsCarousel projects={projects} renderCard={renderCard} />
              </Suspense>
            )}
          </div>
        ) : nearViewport ? (
          <m.div
            className={fanClass}
            initial="hidden"
            whileInView="shown"
            /* Replaces useInView + a triggerAnim state flag. */
            viewport={{ once: true }}
          >
            {projects.map((proj, index) => {
              const { rotate, x, y, z } = fanLayout[index];
              return (
                <m.div
                  key={proj.name}
                  style={{ zIndex: z }}
                  className={fanCardClass}
                  variants={{
                    hidden: { opacity: 0, rotate: 0 },
                    shown: { opacity: 1, rotate },
                  }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <m.div
                    variants={{
                      hidden: { x: "-50%", y: "0%" },
                      shown: { x, y },
                    }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ scale: 1.1 }}
                  >
                    {renderCard(proj)}
                  </m.div>
                </m.div>
              );
            })}
            <p className={captionClass}>{currentCard}</p>
          </m.div>
        ) : (
          /*
           * The fan before the section nears the viewport: the same elements
           * as plain divs, frozen in the "hidden" variant's styles (this is
           * exactly what Motion server-renders for it). The cards are at
           * opacity 0 either way, so the swap to the animated version is
           * invisible, and whileInView still plays the fan-out on arrival.
           *
           * What it saves is hydrating eleven Motion elements during page
           * load, which were the bulk of Motion's per-element setup on this
           * page, and which a phone discards straight away for the carousel.
           */
          <div className={fanClass}>
            {projects.map((proj, index) => (
              <div
                key={proj.name}
                style={{ zIndex: fanLayout[index].z, opacity: 0, transform: "none" }}
                className={fanCardClass}
              >
                <div style={{ transform: "translateX(-50%)" }}>{renderCard(proj)}</div>
              </div>
            ))}
            <p className={captionClass}>{currentCard}</p>
          </div>
        )}
      </div>
    </>
  );
};

export default Projects;
