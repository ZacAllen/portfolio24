"use client";

import { useState } from "react";
import linkedin from "../../../public/assets/img/linkedin.webp";
import github from "../../../public/assets/img/github.png";
import MCard from "../components/MCard";
import CardBackSide from "../components/CardBackSide";
import RotatingCard from "../components/RotatingCard";

const cardBackText = [
  { title: "HTML5", subtitle: "It's not programming?" },
  { title: "CSS3 ", subtitle: "Can you center a div?" },
  { title: "TypeScript", subtitle: "Don't over-cast!" },
  { title: "JavaScript", subtitle: "Too many frameworks!" },
  { title: "Java ", subtitle: "Everyone's favorite!" },
];

const myCardBg = "bg-linear-to-b from-[#485A9A] to-[#3A4634]";
const description =
  "Zach is a front-end developer based in Atlanta, GA. In his free time, he enjoys gaming, studying history, taekwondo, and fencing.";
const flavorText = `"We're in the round era of web design. I predict by 2028, we'll enter another angular age."`;
const footerIcons = [github, linkedin];

const Landing = () => {
  const [cardBackTitle, setCardBackTitle] = useState(cardBackText[0].title);
  const [cardBackSubtitle, setCardBackSubtitle] = useState(cardBackText[0].subtitle);

  const cardFront = (
    <MCard
      id="landing-card"
      priority
      title="Zach Allen"
      image="/assets/img/Me.jpg"
      type="FE Developer - Human Nerd"
      bgClass={myCardBg}
      description={description}
      flavorText={flavorText}
      footerIcons={footerIcons}
      footerText="© 1997"
    />
  );
  const cardBack = <CardBackSide title={cardBackTitle} subtitle={cardBackSubtitle} />;

  return (
    <section className="my-32 min-h-[80vh] lg:mb-0 lg:flex lg:min-h-0 lg:items-center">
      {/*
       * grid-cols-1 is minmax(0, 1fr): without it the implicit column sizes to
       * its widest child and can push content past the page padding.
       */}
      <div className="grid w-full grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-1" />

        <div className="flex lg:col-span-7">
          <div className="flex w-full flex-col items-baseline justify-center">
            <h1 className="pl-0 font-display text-[4rem] leading-[0.75] text-fg sm:pl-16 sm:text-[6rem]">Zach Allen</h1>
            <p className="pl-0 font-display text-2xl text-fg sm:pl-32 sm:text-5xl">Front-End Developer</p>

            <hr className="my-5 w-full border-t border-pale lg:hidden" />

            {/*
             * Full-bleed below lg, a rounded pill above it. The bleed is the
             * 100vw + centering trick: it sits centered on the page however
             * much padding the container has. It only stays contained because
             * the grid above is grid-cols-1; with an auto-sized column, this
             * 100vw box would widen the column and drag everything with it.
             */}
            <div className="relative left-1/2 my-8 flex w-screen -translate-x-1/2 items-center justify-start bg-fg [filter:drop-shadow(0px_5px_2px_darkgray)] lg:left-auto lg:w-3/4 lg:translate-x-0 lg:rounded-4xl lg:[filter:drop-shadow(8px_8px_1px_darkgray)] dark:[filter:drop-shadow(0px_5px_2px_black)] lg:dark:[filter:drop-shadow(8px_8px_1px_black)]">
              <p className="min-h-20 p-4 font-body text-xl text-fg-inverse">
                Building <span className="text-clay-on-dark dark:text-clay-on-light">smart</span>,{" "}
                <span className="text-brand-on-dark dark:text-brand-on-light">performant</span>, &amp;{" "}
                <span className="text-jade-on-dark dark:text-jade-on-light">accessible</span> sites worth sharing on the
                web.
              </p>
            </div>
          </div>
        </div>

        <div className="flex min-h-125 justify-center lg:col-span-3 lg:min-h-0">
          <RotatingCard
            frontCardComponent={cardFront}
            backCardComponent={cardBack}
            cardBackText={cardBackText}
            setCardBackSubtitle={setCardBackSubtitle}
            setCardBackTitle={setCardBackTitle}
          />
        </div>

        <div className="lg:col-span-1" />
      </div>
    </section>
  );
};

export default Landing;
