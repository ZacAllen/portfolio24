"use client";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { ThemeProvider } from "@/lib/theme-context";
import { ViewportProvider } from "@/lib/viewport-context";

const AppContainer = ({ children }) => {
  return (
    <ThemeProvider>
      <ViewportProvider>
        <Navbar />
        {/* Pages own their own max-width; this just sets the shared top offset. */}
        <main className="overflow-hidden pt-[5vh]">{children}</main>
        <Footer />
      </ViewportProvider>
    </ThemeProvider>
  );
};

export default AppContainer;
