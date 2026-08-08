"use client";

import Image from "next/image";
import clsx from "clsx";
import { CircleUserRound } from "lucide-react";
import { useMobile } from "@/utils/helpers/MobileContext";

/**
 * MTG-styled card used by the landing and project sections.
 *
 * The card is internally always "light" — black frame, cream text panel —
 * regardless of the site theme, so its text colors are set explicitly rather
 * than inherited from `--fg`.
 *
 * @param {object} props
 * @param {string} [props.id] - id attribute for the card wrapper
 * @param {string} props.title
 * @param {string} props.image - absolute public path to the card art
 * @param {string} props.type - type/category line
 * @param {string} props.description
 * @param {string} [props.flavorText]
 * @param {string} props.background - CSS background for the card frame
 * @param {Array<import("next/image").StaticImageData>} props.footerIcons
 * @param {string} props.footerText
 * @param {boolean} [props.isGroup] - card is part of the fanned hand
 * @param {(title: string) => void} [props.setCurrentCard]
 */
const MCard = ({
  id,
  title,
  image,
  type,
  description,
  flavorText,
  background,
  footerIcons,
  footerText,
  isGroup,
  setCurrentCard,
}) => {
  const isMobile = useMobile();

  const setCurrentMobile = () => {
    if (isMobile && setCurrentCard) setCurrentCard(title);
  };

  return (
    <div id={id} onMouseEnter={() => setCurrentCard && setCurrentCard(title)} onClick={setCurrentMobile}>
      <div
        className={clsx(
          "aspect-8/13 max-w-[345px] rounded-[10px] bg-black p-[10px]",
          isGroup ? "max-h-[450px] min-w-[240px] max-md:max-h-[392px]" : "max-h-[511px] min-h-[480px] min-w-[300px]",
        )}
      >
        <div className="rounded-[10px] p-[5px]" style={{ background }}>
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
            <Image src={image} alt="" fill sizes="(max-width: 768px) 90vw, 345px" className="object-cover" />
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
