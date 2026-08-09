"use client";

import { useContext, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { AnimatePresence, motion, useAnimate } from "motion/react";
import { Menu, Moon, Sun, X } from "lucide-react";
import ResumeModal, { RESUME_URL } from "./ResumeModal";
import { DarkModeContext } from "@/utils/helpers/DarkModeContext";
import { useMobile } from "@/utils/helpers/MobileContext";
import logo from "../../../public/assets/img/logolight.png";
import logoDark from "../../../public/assets/img/logodark.png";

/*
 * Border width is constant across themes. The MUI original used `border: none`
 * in dark mode and 2px in light, so every toggle shifted the buttons by 4px.
 */
const navButton =
  "mx-2 w-30 cursor-pointer rounded-4xl border-2 border-deep bg-deep py-2 font-body font-semibold text-pale transition dark:border-pale dark:bg-pale dark:text-deep";

const mobileLink = "mt-4 font-body text-2xl text-fg";

const divider = "border-t border-fg/20";

/** Both logos render; CSS picks one, so there is no swap on hydration. */
const Logo = ({ size }) => (
  <>
    <Image src={logoDark} width={size} height={size} alt="Zach Allen logo" className="hidden dark:block" />
    <Image src={logo} width={size} height={size} alt="Zach Allen logo" className="dark:hidden" />
  </>
);

const Navbar = () => {
  const isMobile = useMobile();
  const darkMode = useContext(DarkModeContext);
  const [scope, animate] = useAnimate();
  const [logoScope, animateLogo] = useAnimate();
  const [isExpanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(false);

  const toggleTheme = () => {
    const degrees = darkMode.isDarkMode ? 360 : -360;
    animate(scope.current, { rotate: degrees }, { duration: 0.5 });
    animateLogo(logoScope.current, { rotate: degrees }, { duration: 0.5 });
    darkMode.toggleTheme();
  };

  const selectTheme = (next) => {
    if (darkMode.mode !== next) darkMode.setTheme(next);
  };

  const showResume = () => {
    if (isMobile) window.open(RESUME_URL, "_blank");
    else setOpen(true);
  };

  return (
    <div className="grow">
      <ResumeModal open={open} setOpen={setOpen} />

      <header
        className={clsx(
          "fixed top-0 left-0 z-10 w-full bg-linear-to-b from-mint to-transparent dark:from-deep",
          // Below md the gradient stretches to cover the expanded menu.
          isExpanded ? "from-90% md:from-50%" : "from-30% md:from-50%",
        )}
      >
        {!isMobile ? (
          <div className="relative flex min-h-16 items-center px-6 before:absolute before:top-1/2 before:left-0 before:w-screen before:-translate-y-1/2 before:border-t-[3px] before:border-deep before:bg-black before:content-[''] dark:before:border-pale">
            <div className="flex w-full justify-between">
              <div className="flex items-center">
                <Link href="/" aria-label="Home" prefetch>
                  <motion.div ref={logoScope} className="origin-center p-3">
                    <Logo size={75} />
                  </motion.div>
                </Link>
                <Link href="/#projects" prefetch className="ml-8">
                  <span className={navButton}>Projects</span>
                </Link>
                <button type="button" className={navButton} onClick={showResume}>
                  Resume
                </button>
              </div>

              <div className="flex items-center">
                <Link href="/contact" prefetch>
                  <span className={navButton}>Contact</span>
                </Link>
                <motion.div ref={scope} className="mx-8">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={darkMode.isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
                    className="flex cursor-pointer rounded-full border-2 border-deep bg-deep p-2 dark:border-pale dark:bg-pale"
                  >
                    {darkMode.isDarkMode ? (
                      <Moon size={36} className="text-pale dark:text-deep" />
                    ) : (
                      <Sun size={36} className="text-pale dark:text-deep" />
                    )}
                  </button>
                </motion.div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex w-screen flex-col px-4">
            <div className="flex w-full items-center justify-between">
              <Link href="/" aria-label="Home" prefetch>
                <div className="p-3">
                  <Logo size={50} />
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setExpanded((expanded) => !expanded)}
                aria-label={isExpanded ? "Close menu" : "Open menu"}
                aria-expanded={isExpanded}
                aria-controls="mobile-menu"
                className="flex cursor-pointer items-center justify-center text-fg"
              >
                {isExpanded ? <X size={48} /> : <Menu size={48} />}
              </button>
            </div>

            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.nav
                  id="mobile-menu"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className={clsx("overflow-hidden pb-8", divider)}
                >
                  <Link href="/#projects" onClick={() => setExpanded(false)} prefetch>
                    <p className={mobileLink}>Projects</p>
                  </Link>
                  <hr className={divider} />

                  <p className={clsx(mobileLink, "cursor-pointer")} onClick={showResume}>
                    Resume
                  </p>
                  <hr className={divider} />

                  <Link href="/contact" onClick={() => setExpanded(false)} prefetch>
                    <p className={mobileLink}>Contact</p>
                  </Link>
                  <hr className={divider} />

                  <div className="my-2 flex flex-row justify-center">
                    <button
                      type="button"
                      onClick={() => selectTheme("dark")}
                      aria-label="Switch to dark mode"
                      aria-pressed={darkMode.isDarkMode}
                      className="flex w-2/5 cursor-pointer justify-center rounded-l-sm border-r border-deep bg-deep py-2 dark:bg-pale"
                    >
                      <Moon size={36} className="text-pale dark:text-jade" />
                    </button>
                    <button
                      type="button"
                      onClick={() => selectTheme("light")}
                      aria-label="Switch to light mode"
                      aria-pressed={!darkMode.isDarkMode}
                      className="flex w-2/5 cursor-pointer justify-center rounded-r-sm border-l border-deep bg-deep py-2 dark:bg-pale"
                    >
                      <Sun size={36} className="text-jade dark:text-deep" />
                    </button>
                  </div>
                </motion.nav>
              )}
            </AnimatePresence>
          </div>
        )}
      </header>
    </div>
  );
};

export default Navbar;
