"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { AnimatePresence, m } from "motion/react";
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

const themeOptions = [
  { mode: "dark", label: "Dark", Icon: Moon },
  { mode: "light", label: "Light", Icon: Sun },
] as const;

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
  /*
   * Target rotation for the logo and theme button, both of which spin a full
   * turn on each theme toggle: forward into light, back into dark. Declarative
   * rather than useAnimate, which would pull Motion's whole imperative
   * animation engine into the initial bundle (see MotionProvider).
   */
  const [spin, setSpin] = useState(0);
  const [isExpanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(false);

  const toggleTheme = () => {
    setSpin(theme.isDark ? 360 : -360);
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
                <m.div
                  className="origin-center p-3"
                  initial={false}
                  animate={{ rotate: spin }}
                  transition={{ duration: 0.5 }}
                >
                  <Logo size={75} />
                </m.div>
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
              <m.div className="mx-8" initial={false} animate={{ rotate: spin }} transition={{ duration: 0.5 }}>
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
              </m.div>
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
              <m.nav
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

                {/*
                 * Segmented pill: a tinted track with a solid thumb that slides
                 * to the active option. Built on the fg/fg-inverse tokens, so
                 * it flips with the theme without any dark: variants.
                 */}
                <div className="mt-6 flex justify-center">
                  <div className="relative flex w-full max-w-xs rounded-full border border-fg/20 bg-fg/10 p-1">
                    {themeOptions.map(({ mode, label, Icon }) => {
                      const active = theme.mode === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => selectTheme(mode)}
                          aria-pressed={active}
                          className={clsx(
                            "relative flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full font-body font-semibold uppercase transition-colors",
                            // Deep in both themes: pale on jade is too low-contrast.
                            active ? "text-fg-inverse" : "text-fg/70 hover:text-fg",
                          )}
                        >
                          {active && (
                            <m.span
                              layoutId="theme-thumb"
                              className="absolute inset-0 rounded-full bg-fg"
                              transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                            />
                          )}
                          {/*
                           * Same 360° spin as the desktop toggle: forward as an
                           * option becomes active, back as it is released.
                           * initial={false} keeps it still on first render.
                           */}
                          <m.span
                            className="relative flex"
                            initial={false}
                            animate={{ rotate: active ? 360 : 0 }}
                            transition={{ duration: 0.5 }}
                          >
                            <Icon size={18} />
                          </m.span>
                          <span className="relative">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </m.nav>
            )}
          </AnimatePresence>
        </div>
      </header>
    </div>
  );
};

export default Navbar;
