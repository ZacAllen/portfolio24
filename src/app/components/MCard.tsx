"use client";

import Image, { type StaticImageData } from "next/image";
import clsx from "clsx";
import { CircleUserRound } from "lucide-react";
import { useIsMobile } from "@/lib/viewport-context";

/**
 * MTG-styled card used by the landing and project sections.
 *
 * The card is internally always "light" — black frame, cream text panel —
 * regardless of the site theme, so its text colors are set explicitly rather
 * than inherited from `--fg`.
 */
export interface MCardProps {
  /** id attribute for the card wrapper. */
  id?: string;
  /**
   * Load the card art eagerly at high priority. Only for a card that is the
   * page's largest above-the-fold element (the landing card): it was lazy by
   * default, which cost ~0.8 s of LCP.
   */
  priority?: boolean;
  title: string;
  /** Absolute public path to the card art. */
  image: string;
  /** Type/category line. */
  type: string;
  description: string;
  flavorText?: string;
  /** Tailwind background classes for the card frame, written out in full. */
  bgClass: string;
  footerIcons: StaticImageData[];
  footerText: string;
  /** Card is part of the fanned hand. */
  isGroup?: boolean;
  setCurrentCard?: (title: string) => void;
}

const MCard = ({
  id,
  priority = false,
  title,
  image,
  type,
  description,
  flavorText,
  bgClass,
  footerIcons,
  footerText,
  isGroup,
  setCurrentCard,
}: MCardProps) => {
  const isMobile = useIsMobile();

  const setCurrentMobile = () => {
    if (isMobile && setCurrentCard) setCurrentCard(title);
  };

  return (
    <div id={id} onMouseEnter={() => setCurrentCard && setCurrentCard(title)} onClick={setCurrentMobile}>
      <div
        className={clsx(
          "aspect-8/13 max-w-[345px] rounded-[10px] bg-black p-[10px]",
          isGroup ? "max-h-[450px] min-w-[268px] max-md:max-h-[392px]" : "max-h-[511px] min-h-[480px] min-w-[300px]",
        )}
      >
        <div className={clsx("rounded-[10px] p-[5px]", bgClass)}>
          {/* Title bar */}
          <div className="rounded-[10px] border-[3px] border-black bg-sage p-0.5">
            <p className="pl-2 font-display text-base text-black">{title}</p>
          </div>

          {/* Card art */}
          <div
            className={clsx(
              "relative mx-auto max-w-[95%] border-x-[3px] border-black",
              isGroup ? "h-[194px] max-xl:h-[124px]" : "h-[194px]",
            )}
          >
            <Image
              src={image}
              alt=""
              fill
              // The card is capped at 345px wide at every viewport, so this is
              // exact; "90vw" on phones fetched a larger variant than needed.
              sizes="345px"
              className="object-cover"
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
            />
          </div>

          {/* Type line */}
          <div className="flex flex-row justify-between rounded-[10px] border-[3px] border-black bg-sage pl-[15px] pr-[5px]">
            <p className="font-display text-black">{type}</p>
            <CircleUserRound className="mr-[15px] self-center text-black" size={24} aria-hidden />
          </div>

          {/* Text panel */}
          <div
            className={clsx(
              "relative bottom-[3px] mx-[5px] mb-[-24px] min-h-[7.625rem] border-[3px] border-black bg-cream p-2",
              isGroup && "max-xl:min-h-[8rem]",
            )}
          >
            <p className={clsx("font-body font-semibold text-black/87", isGroup && "max-xl:text-xs")}>{description}</p>
            <p className={clsx("font-body italic text-black/87", isGroup && "max-md:text-xs")}>{flavorText}</p>
          </div>
        </div>

        {/* Footer: tech/social emblems and copyright */}
        <div className="flex justify-between px-[15px] pt-5">
          <div className="flex">
            {footerIcons.map((icon) => (
              <span className="mr-[15px]" key={`${icon.src}${title}`}>
                <Image src={icon} width={24} height={24} alt="" />
              </span>
            ))}
          </div>
          <p className="font-body text-white">{footerText}</p>
        </div>
      </div>
    </div>
  );
};

export default MCard;
