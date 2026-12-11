"use client";

import { lazy, Suspense, useState, type ComponentProps, type CSSProperties } from "react";
import clsx from "clsx";
import Image, { type StaticImageData } from "next/image";
import { m, useReducedMotion } from "motion/react";
import { useNearViewport } from "@/lib/use-near-viewport";
import type { MarqueeSlide } from "./ToolsMarquee";
import {
  Amplitude,
  Claude,
  Codex,
  CodexDark,
  Copilot,
  CopilotDark,
  CSS3,
  Gatsby,
  Git,
  Growthbook,
  HTML5,
  Java,
  JavaScript,
  Jira,
  Mui,
  NextJS,
  Node,
  p5js,
  Processing,
  ReactImg,
  Segment,
  Strapi,
  Svelte,
  T3Code,
  T3CodeDark,
  Tailwind,
  Twilio,
  TypeScript,
} from "../../utils/helpers/skillsConfig";

interface Skill {
  name: string;
  url: StaticImageData;
  /** Variant for dark mode, for single-colour logos that vanish on it. */
  darkUrl?: StaticImageData;
}

const languages: Skill[] = [
  { name: "JavaScript", url: JavaScript },
  { name: "TypeScript", url: TypeScript },
  { name: "HTML5", url: HTML5 },
  { name: "CSS3", url: CSS3 },
  { name: "Java", url: Java },
  { name: "Processing", url: Processing },
  { name: "p5js", url: p5js },
];

const tools: Skill[] = [
  { name: "git", url: Git },
  { name: "React", url: ReactImg },
  { name: "NextJS", url: NextJS },
  { name: "Claude", url: Claude },
  { name: "GPT Codex", url: Codex, darkUrl: CodexDark },
  { name: "GitHub Copilot", url: Copilot, darkUrl: CopilotDark },
  { name: "T3 Code", url: T3Code, darkUrl: T3CodeDark },
  { name: "Node", url: Node },
  { name: "Svelte", url: Svelte },
  { name: "TailwindCSS", url: Tailwind },
  { name: "Gatsby", url: Gatsby },
  { name: "Material UI", url: Mui },
  { name: "Jira", url: Jira },
  { name: "Growthbook", url: Growthbook },
  { name: "Strapi", url: Strapi },
  { name: "Amplitude", url: Amplitude },
  { name: "Segment", url: Segment },
  { name: "Twilio", url: Twilio },
];

/**
 * Both variants render and CSS picks one, as with the navbar logo, so there
 * is no swap on hydration.
 */
const SkillLogo = ({
  skill,
  alt,
  className,
  ...sizing
}: { skill: Skill; alt: string; className?: string } & Pick<
  ComponentProps<typeof Image>,
  "width" | "height" | "style"
>) =>
  skill.darkUrl ? (
    <>
      <Image src={skill.url} alt={alt} className={clsx(className, "dark:hidden")} {...sizing} />
      <Image src={skill.darkUrl} alt={alt} className={clsx(className, "hidden dark:block")} {...sizing} />
    </>
  ) : (
    <Image src={skill.url} alt={alt} className={className} {...sizing} />
  );

const slideText = "mt-4 font-body text-base text-fg md:text-2xl";

/* Deferred: see ToolsMarquee and the placeholder below. */
const ToolsMarquee = lazy(() => import("./ToolsMarquee"));

const marqueeClass =
  "swiper-transition mask-[linear-gradient(90deg,transparent_1%,black_5%,black_95%,transparent_99%)]";
const marqueeSlideClass = "flex! flex-col items-center justify-center";

/**
 * Stand-in for the marquee until Swiper loads: the same slides at the same
 * widths, in a clipped row, reproducing what Swiper's base CSS plus its
 * inline slide widths produce at rest (first slide at the left edge). The
 * swap is therefore invisible except that the strip starts moving.
 *
 * Also what the server renders, which is an improvement on before: Swiper's
 * own SSR markup has no slide widths until it initializes, so it briefly
 * showed one full-width slide.
 */
const MarqueePlaceholder = ({ slides, desktopSlides }: { slides: MarqueeSlide[]; desktopSlides: number }) => (
  <div className={clsx(marqueeClass, "relative z-1 overflow-hidden")}>
    <div className="relative z-1 box-content flex w-full" style={{ "--per-view": desktopSlides } as CSSProperties}>
      {slides.map(({ key, content }) => (
        <div
          key={key}
          className="relative flex w-1/3 shrink-0 flex-col items-center justify-center md:w-[calc(100%/var(--per-view))]"
        >
          {content}
        </div>
      ))}
    </div>
  </div>
);

/**
 * One labelled group of skills, shown either as an auto-scrolling marquee or
 * as a static list. The languages and tools blocks were previously duplicated
 * in full, including four copies of the scale-out/swap/scale-in sequence.
 */
interface ToolSectionProps {
  label: string;
  items: Skill[];
  /** slidesPerView at md and up. */
  desktopSlides: number;
  reverse?: boolean;
}

const ToolSection = ({ label, items, desktopSlides, reverse = false }: ToolSectionProps) => {
  const [showSlider, setShowSlider] = useState(true);
  // Scale out, swap views while hidden, scale back in. Declarative rather
  // than useAnimate, which pulls in Motion's whole imperative engine.
  const [shrunk, setShrunk] = useState(false);
  const reduceMotion = useReducedMotion();
  const [nearRef, nearViewport] = useNearViewport<HTMLDivElement>();

  const slides: MarqueeSlide[] = items.map((item) => ({
    key: item.name,
    content: (
      <>
        <SkillLogo
          skill={item}
          height={0}
          width={0}
          // Decorative in both views: the name is printed right below.
          alt=""
          style={{ maxWidth: "80%", maxHeight: "75px", width: "auto" }}
        />
        <p className={slideText}>{item.name}</p>
      </>
    ),
  }));
  const placeholder = <MarqueePlaceholder slides={slides} desktopSlides={desktopSlides} />;

  const toggleView = () => {
    setShrunk(true);
    setTimeout(() => {
      setShowSlider((shown) => !shown);
      setShrunk(false);
    }, 200);
  };

  return (
    <>
      <div className="mb-2">
        <button
          type="button"
          onClick={toggleView}
          aria-pressed={!showSlider}
          className="inline-block cursor-pointer font-display text-2xl text-fg hover:underline sm:text-[2rem]"
        >
          {label} *
        </button>
      </div>

      <div ref={nearRef} className="relative mb-16">
        <m.div initial={false} animate={{ scale: shrunk ? 0 : 1 }} transition={{ duration: 0.2 }}>
          {showSlider ? (
            // Swiper only once the strip is about to scroll into view; the
            // placeholder covers both "not yet" and "chunk still loading".
            nearViewport ? (
              <Suspense fallback={placeholder}>
                <ToolsMarquee
                  slides={slides}
                  desktopSlides={desktopSlides}
                  reverse={reverse}
                  reduceMotion={!!reduceMotion}
                  className={marqueeClass}
                  slideClassName={marqueeSlideClass}
                />
              </Suspense>
            ) : (
              placeholder
            )
          ) : (
            <div className="grid w-full grid-cols-8 md:w-[66%]">
              {items.map((item) => (
                <div className="col-span-4 my-1 grid grid-cols-subgrid" key={item.name}>
                  <div className="flex items-center">
                    <SkillLogo skill={item} width={50} alt="" />
                  </div>
                  <div className="ml-4 lg:ml-0">
                    <p className={slideText}>{item.name}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </m.div>
      </div>
    </>
  );
};

const Tools = () => (
  <div className="my-32">
    <div className="mb-16">
      <h2 className="font-display text-[4rem] text-fg">My Tools</h2>
      <p className="m-0 font-display text-base text-fg sm:ml-8 sm:text-2xl">* Click for list view</p>
    </div>

    <ToolSection label="Programming Languages" items={languages} desktopSlides={6} />
    <ToolSection label="Tools &amp; Frameworks" items={tools} desktopSlides={7} reverse />
  </div>
);

export default Tools;
