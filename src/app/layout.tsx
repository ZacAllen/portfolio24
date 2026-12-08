import type { Metadata } from "next";
import type { ReactNode } from "react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { ThemeProvider } from "@/lib/theme-context";
import { ViewportProvider } from "@/lib/viewport-context";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zach Allen - Frontend Dev",
  description: "Portfolio Site for Zach Allen, Atlanta-based Frontend Developer",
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
 */
/*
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
        <ThemeProvider>
          <ViewportProvider>
            <Navbar />
            {/* Pages own their own max-width; this just sets the shared top offset. */}
            <main className="overflow-hidden pt-[5vh]">{children}</main>
            <Footer />
          </ViewportProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
