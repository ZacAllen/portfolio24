"use client";

import { useState, type ComponentProps } from "react";
import clsx from "clsx";
import Image, { type StaticImageData } from "next/image";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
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
  const [scope, animate] = useAnimate();
  const [showSlider, setShowSlider] = useState(true);
  const reduceMotion = useReducedMotion();

  const toggleView = () => {
    animate(scope.current, { scale: 0 }, { duration: 0.2 });
    setTimeout(() => {
      setShowSlider((shown) => !shown);
      animate(scope.current, { scale: 1 }, { duration: 0.2 });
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

      <div className="relative mb-16">
        <motion.div ref={scope}>
          {showSlider ? (
            <Swiper
              // Swiper reads `autoplay` once at init, so remount when the
              // preference resolves rather than relying on a live update.
              key={reduceMotion ? "static" : "autoplay"}
              className="swiper-transition mask-[linear-gradient(90deg,transparent_1%,black_5%,black_95%,transparent_99%)]"
              freeMode
              direction="horizontal"
              modules={[Autoplay]}
              // Swiper's own breakpoints, so this no longer needs a JS media query.
              breakpoints={{ 0: { slidesPerView: 3 }, 768: { slidesPerView: desktopSlides } }}
              // Off under prefers-reduced-motion: the strip stays swipeable but
              // never moves on its own.
              autoplay={reduceMotion ? false : { delay: 0, reverseDirection: reverse, disableOnInteraction: false }}
              speed={1800}
              loop
            >
              {items.map((item) => (
                <SwiperSlide key={item.name} className="flex! flex-col items-center justify-center">
                  <SkillLogo
                    skill={item}
                    height={0}
                    width={0}
                    // Decorative in both views: the name is printed right below.
                    alt=""
                    style={{ maxWidth: "80%", maxHeight: "75px", width: "auto" }}
                  />
                  <p className={slideText}>{item.name}</p>
                </SwiperSlide>
              ))}
            </Swiper>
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
        </motion.div>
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
