import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { ThemeProvider } from "@/lib/theme-context";
import { ViewportProvider } from "@/lib/viewport-context";
import { fontVariables } from "@/lib/fonts";
import { BASE_OPEN_GRAPH, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

/*
 * The OG image, icons, sitemap, and robots.txt are file conventions in this
 * directory (opengraph-image.tsx, icon.png, apple-icon.tsx, sitemap.ts,
 * robots.ts); Next links them into <head> automatically.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { ...BASE_OPEN_GRAPH, title: SITE_TITLE, description: SITE_DESCRIPTION, url: "/" },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
};

/* Browser chrome color, matched to the top of each theme's background. */
export const viewport: Viewport = {
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#152c38" },
    { media: "(prefers-color-scheme: light)", color: "#a6c9bf" },
  ],
};

/*
 * Runs before first paint so the theme never flashes. Kept deliberately tiny
 * and dependency-free; it is the only thing that must execute ahead of
 * hydration. The theme context reads the class back on mount.
 */
const themeScript = `
try {
  var stored = localStorage.getItem("theme");
  var dark = stored ? stored === "dark" : !matchMedia("(prefers-color-scheme: light)").matches;
  document.documentElement.classList.toggle("dark", dark);
} catch (e) {}
`;

/*
 * No headers() call: the user-agent sniff it existed for is gone, replaced by
 * a matchMedia subscription on the client. That call alone opted every route
 * out of static generation.
 *
 * The providers are client components, but the layout itself stays a server
 * component: it only renders them. That is why the former AppContainer — a
 * "use client" wrapper whose only job was this nesting — could be deleted.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // `dark` matches the SSR default; the script above corrects it pre-paint,
    // which is a deliberate mismatch React should not warn about.
    <html lang="en" className={`${fontVariables} dark`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {/* First focusable element, so keyboard users can jump past the nav. */}
        <a
          href="#main"
          className="sr-only z-50 rounded-4xl bg-fg px-4 py-2 font-body font-semibold text-fg-inverse focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          Skip to content
        </a>
        <ThemeProvider>
          <ViewportProvider>
            {/*
             * "user" makes every Motion animation honor prefers-reduced-motion:
             * transforms and layout animations jump to their end state, while
             * opacity still fades. RotatingCard's perpetual flip is a
             * transform, but it also needs to stop repeating, so it checks
             * useReducedMotion() itself.
             */}
            <MotionConfig reducedMotion="user">
              <Navbar />
              {/* Pages own their own max-width; this just sets the shared top offset.
                  tabIndex -1 lets the skip link move focus here, not only scroll. */}
              <main id="main" tabIndex={-1} className="overflow-hidden pt-[5vh] outline-none">
                {children}
              </main>
              <Footer />
            </MotionConfig>
          </ViewportProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
