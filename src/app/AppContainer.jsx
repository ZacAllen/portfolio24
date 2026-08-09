"use client";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { ThemeProvider } from "@/lib/theme-context";
import { MobileProvider } from "@/utils/helpers/MobileContext";

const AppContainer = ({ children, isMobile }) => {
  return (
    <ThemeProvider>
      <MobileProvider isMobile={isMobile}>
        <Navbar />
        {/* Pages own their own max-width; this just sets the shared top offset. */}
        <main className="overflow-hidden pt-[5vh]">{children}</main>
        <Footer />
      </MobileProvider>
    </ThemeProvider>
  );
};

export default AppContainer;
