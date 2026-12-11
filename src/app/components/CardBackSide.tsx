import Image from "next/image";
import clsx from "clsx";
import logoDark from "../../../public/assets/img/logolight.png";

/**
 * Back face of the rotating landing card. Fills its parent — RotatingCard
 * positions it over the front face — so it no longer needs measured
 * width/height props.
 */
interface CardBackSideProps {
  title: string;
  subtitle: string;
}

const CardBackSide = ({ title, subtitle }: CardBackSideProps) => {
  const isShortTitle = title.length < 6;

  return (
    // text-black pins currentColor so the card ignores the theme's --fg.
    <div className="h-full w-full rounded-2xl bg-black text-black">
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex h-[95%] w-[90%] items-center justify-center bg-[#5e3c2e]">
          <div className="flex h-[95%] w-[90%] items-center justify-center outline-1">
            <div className="flex h-[90%] w-[90%] rounded-[50%] bg-[#a26147] outline-1 outline-teal-700">
              <div className="flex h-full w-full flex-col items-center justify-between">
                {/*
                 * h-24 is the height this block has in Belwe: one line, set by
                 * the 6rem drop cap's leading-24, for every title. Pinning it
                 * means that if the font arrives after first paint, the swap
                 * cannot push the logo and banner below down: in the wider
                 * fallback font the title wraps and the block would grow.
                 */}
                <div className="relative mt-[20%] h-24 text-[6rem] leading-[1.2]">
                  <p
                    className={clsx(
                      "z-2 bg-linear-to-b from-[#3a7373] to-[#51c8c8] bg-clip-text font-magic leading-[1.2] text-transparent [-webkit-text-stroke:1px_#000]",
                      isShortTitle ? "text-[3.5rem]" : "text-[2.2rem]",
                    )}
                  >
                    <span className="inline-block align-top text-[6rem] leading-24">{title.charAt(0)}</span>
                    {title.slice(1)}
                  </p>
                  <p
                    className={clsx(
                      "absolute left-1/4 whitespace-nowrap font-magic text-base text-white",
                      isShortTitle ? "bottom-3.75" : "bottom-7.5",
                    )}
                  >
                    {subtitle}
                  </p>
                </div>

                <div className="mt-[20%] p-2">
                  <Image src={logoDark} alt="" width={100} height={100} />
                </div>

                <div className="mb-[10%] bg-[#47a2a2] p-0.5">
                  <p className="border border-black font-magic-sub text-base uppercase tracking-[0.4em] [-webkit-text-stroke:1px_#000]">
                    Webmaster
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardBackSide;
