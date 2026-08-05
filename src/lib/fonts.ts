import { Jaldi, Londrina_Solid, Eagle_Lake } from "next/font/google";
import localFont from "next/font/local";

/**
 * Single source of truth for the site's typefaces.
 *
 * Each font exposes a CSS variable (`--ff-*`) that `globals.css` maps onto a
 * Tailwind font token (`--font-*`), giving `font-display`, `font-body`, etc.
 * The raw and mapped names are kept distinct on purpose: `--font-display:
 * var(--font-display)` would be self-referential.
 *
 * `src/theme.js` also reads these while MUI is still around; it goes away in
 * Phase 2, at which point this is the only place fonts are defined.
 */

export const display = Londrina_Solid({
  weight: ["300", "400"],
  subsets: ["latin"],
  display: "swap",
  variable: "--ff-display",
});

export const body = Jaldi({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--ff-body",
});

export const magicSub = Eagle_Lake({
  weight: ["400"],
  subsets: ["latin"],
  display: "swap",
  variable: "--ff-magic-sub",
});

export const magic = localFont({
  src: "../../public/fonts/Belwe-Std-Bold.otf",
  display: "swap",
  variable: "--ff-magic",
});

/** Applied to <html> so every `--ff-*` variable is in scope at :root. */
export const fontVariables = [display.variable, body.variable, magic.variable, magicSub.variable].join(" ");
