"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";

/** Below Tailwind's `md`. Kept here so JS and CSS agree on one number. */
export const MOBILE_QUERY = "(max-width: 767.98px)";

/*
 * Same pattern as the theme context: subscribe to the platform rather than
 * mirroring it into React state. One matchMedia listener lives at the
 * provider, so consumers are free.
 *
 * The server snapshot is `false` (desktop). The viewport is not knowable
 * during SSR, so this is a guess — but it is a guess about which tree to put
 * in the static HTML, not about what the user sees. Returning `null` instead
 * would leave the projects section empty in the prerendered markup, which
 * costs crawlable content for no visual gain: the desktop tree ships with
 * Motion's `initial` variant applied, so those cards are present in the HTML
 * at opacity 0 and invisible until the client decides.
 */
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const getSnapshot = () => window.matchMedia(MOBILE_QUERY).matches;
const getServerSnapshot = () => false;

// Defaults to the server snapshot, so a consumer outside the provider behaves
// exactly like one during SSR.
const ViewportContext = createContext<boolean>(false);

export const ViewportProvider = ({ children }: { children: ReactNode }) => {
  const isMobile = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return <ViewportContext.Provider value={isMobile}>{children}</ViewportContext.Provider>;
};

/** false through SSR/hydration, then live across resizes. */
export const useIsMobile = (): boolean => useContext(ViewportContext);
