"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { AnimatePresence, motion, useAnimate } from "motion/react";
import { Menu, Moon, Sun, X } from "lucide-react";
import ResumeModal, { RESUME_URL } from "./ResumeModal";
import { useThemeMode, type ThemeMode } from "@/lib/theme-context";
import logo from "../../../public/assets/img/logolight.png";
import logoDark from "../../../public/assets/img/logodark.png";

/*
 * Border width is constant across themes. The MUI original used `border: none`
 * in dark mode and 2px in light, so every toggle shifted the buttons by 4px.
 * Applied directly to <Link>/<button>; inline-flex lets the fixed size take
 * effect on the <a> elements (inline by default) and centers the label within
 * the 120x36 box.
 */
const navButton =
  "mx-2 inline-flex h-9 w-30 items-center justify-center uppercase cursor-pointer rounded-4xl border-2 border-deep bg-deep font-body font-semibold text-pale transition dark:border-pale dark:bg-pale dark:text-deep";

const mobileLink = "mt-4 font-body text-2xl text-fg";

const divider = "border-t border-fg/20";

/** Both logos render; CSS picks one, so there is no swap on hydration. */
const Logo = ({ size }: { size: number }) => (
  <>
    <Image src={logoDark} width={size} height={size} alt="Zach Allen logo" className="hidden dark:block" />
    <Image src={logo} width={size} height={size} alt="Zach Allen logo" className="dark:hidden" />
  </>
);

/*
 * Both navs render and CSS picks one, so this component reads no viewport
 * state at all. Each tree owns its own resume behavior — desktop opens the
 * modal, mobile opens the PDF directly — which is what removed the last
 * reason to branch in JS.
 */
const Navbar = () => {
  const theme = useThemeMode();
  const [scope, animate] = useAnimate();
  const [logoScope, animateLogo] = useAnimate();
  const [isExpanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(false);

  const toggleTheme = () => {
    const degrees = theme.isDark ? 360 : -360;
    animate(scope.current, { rotate: degrees }, { duration: 0.5 });
    animateLogo(logoScope.current, { rotate: degrees }, { duration: 0.5 });
    theme.toggleTheme();
  };

  const selectTheme = (next: ThemeMode) => {
    if (theme.mode !== next) theme.setTheme(next);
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
        {/* Desktop */}
        <div className="relative hidden min-h-16 items-center px-6 before:absolute before:top-1/2 before:left-0 before:w-screen before:-translate-y-1/2 before:border-t-[3px] before:border-deep before:bg-black before:content-[''] md:flex dark:before:border-pale">
          <div className="flex w-full justify-between z-50">
            <div className="flex items-center">
              <Link href="/" aria-label="Home" prefetch className="mr-8">
                <motion.div ref={logoScope} className="origin-center p-3">
                  <Logo size={75} />
                </motion.div>
              </Link>
              <Link href="/#projects" prefetch className={navButton}>
                Projects
              </Link>
              <button type="button" className={navButton} onClick={() => setOpen(true)}>
                Resume
              </button>
            </div>

            <div className="flex items-center">
              <Link href="/contact" prefetch className={navButton}>
                Contact
              </Link>
              <motion.div ref={scope} className="mx-8">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={theme.isDark ? "Switch to light mode" : "Switch to dark mode"}
                  className="flex cursor-pointer rounded-full border-2 border-deep bg-deep p-2 dark:border-pale dark:bg-pale"
                >
                  {theme.isDark ? (
                    <Moon size={36} className="text-pale dark:text-deep" />
                  ) : (
                    <Sun size={36} className="text-pale dark:text-deep" />
                  )}
                </button>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Mobile */}
        <div className="flex w-full flex-col px-4 md:hidden">
          <div className="flex w-full items-center justify-between">
            <Link href="/" aria-label="Home" prefetch>
              <div className="py-3">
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

                <a href={RESUME_URL} target="_blank" rel="noreferrer" onClick={() => setExpanded(false)}>
                  <p className={mobileLink}>Resume</p>
                </a>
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
                    aria-pressed={theme.isDark}
                    className="flex w-2/5 cursor-pointer justify-center rounded-l-sm border-r border-deep bg-deep py-2 dark:bg-pale"
                  >
                    <Moon size={36} className="text-pale dark:text-jade" />
                  </button>
                  <button
                    type="button"
                    onClick={() => selectTheme("light")}
                    aria-label="Switch to light mode"
                    aria-pressed={!theme.isDark}
                    className="flex w-2/5 cursor-pointer justify-center rounded-r-sm border-l border-deep bg-deep py-2 dark:bg-pale"
                  >
                    <Sun size={36} className="text-jade dark:text-deep" />
                  </button>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </header>
    </div>
  );
};

export default Navbar;
