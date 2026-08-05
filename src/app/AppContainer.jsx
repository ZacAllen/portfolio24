"use client";

import Navbar from "./components/Navbar";
import Margin from "./components/Margin";
import Footer from "./components/Footer";
import { DarkModeContextProvider } from "@/utils/helpers/DarkModeContext";
import { MobileProvider } from "@/utils/helpers/MobileContext";

const AppContainer = ({ children, isMobile }) => {
  return (
    <DarkModeContextProvider>
      <MobileProvider isMobile={isMobile}>
        <Navbar />
        {/* Define consistent margin for all children of Layout */}
        <Margin>{children}</Margin>
        <Footer />
      </MobileProvider>
    </DarkModeContextProvider>
  );
};

export default AppContainer;
