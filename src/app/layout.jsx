import { AppRouterCacheProvider } from "@mui/material-nextjs/v13-appRouter";
import AppContainer from "./AppContainer";
import { ThemeProvider } from "@mui/material";
import theme from "@/theme";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";
import { headers } from "next/headers";

export const metadata = {
  title: "Zach Allen - Frontend Dev",
  description: "Portfolio Site for Zach Allen, Atlanta-based Frontend Developer",
};

/*
 * Runs before first paint so the theme never flashes. Kept deliberately tiny
 * and dependency-free; it is the only thing that must execute ahead of
 * hydration. DarkModeContext reads the class back on mount.
 */
const themeScript = `
try {
  var stored = localStorage.getItem("theme");
  var dark = stored ? stored === "dark" : !matchMedia("(prefers-color-scheme: light)").matches;
  document.documentElement.classList.toggle("dark", dark);
} catch (e) {}
`;

/* Layout contains all components of website pages denoted as children */
export default function RootLayout({ children }) {
  const headersList = headers();
  const userAgent = headersList.get("user-agent") || "";
  const isServerMobile = /mobile|android|iphone|ipad|phone/i.test(userAgent);
  return (
    // `dark` matches the SSR default; the script above corrects it pre-paint,
    // which is a deliberate mismatch React should not warn about.
    <html lang="en" className={`${fontVariables} dark`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <AppRouterCacheProvider>
        <ThemeProvider theme={theme}>
          <body>
            <AppContainer isMobile={isServerMobile}>{children}</AppContainer>
          </body>
        </ThemeProvider>
      </AppRouterCacheProvider>
    </html>
  );
}
