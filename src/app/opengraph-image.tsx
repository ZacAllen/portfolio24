import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_TITLE } from "@/lib/site";

/*
 * The link preview for Slack, LinkedIn, iMessage, etc. No dynamic inputs, so
 * Next renders it once at build time and serves a static PNG. Twitter/X falls
 * back to og:image, so there is no separate twitter-image.
 *
 * Colors are the dark-theme tokens from globals.css, written out because
 * Satori can't read CSS variables. The font is Satori's default: next/font
 * only produces woff2, which Satori can't load, and fetching TTFs from Google
 * at build time would make the build depend on the network.
 */

export const alt = SITE_TITLE;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/*
 * Each run is laid out as its own flex item with a fixed gap: Satori collapses
 * whitespace at span boundaries unpredictably, which put a stray space before
 * the comma and indented the wrapped line when this was written as spans.
 */
const tagline: { text: string; color?: string; trail?: string }[] = [
  { text: "Building" },
  { text: "smart", color: "#9e743a", trail: "," },
  { text: "performant", color: "#3b7a9e", trail: "," },
  { text: "&" },
  { text: "accessible", color: "#3a9e82" },
  ...["sites", "worth", "sharing", "on", "the", "web."].map((text) => ({ text })),
];

const color = {
  deep: "#152c38",
  mid: "#375668",
  pale: "#d9d9d9",
};

export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/assets/img/logodark.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        padding: "0 96px",
        gap: 72,
        background: `linear-gradient(to bottom, ${color.deep}, ${color.mid} 55%, ${color.deep})`,
        color: color.pale,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img> only */}
      <img src={logoSrc} width={300} height={300} alt="" />
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1 }}>Zach Allen</div>
        <div style={{ fontSize: 48, marginTop: 16, color: color.pale, opacity: 0.85 }}>Front-End Developer</div>
        <div
          style={{ display: "flex", flexWrap: "wrap", columnGap: 10, fontSize: 32, marginTop: 48, lineHeight: 1.35 }}
        >
          {tagline.map(({ text, color: runColor, trail }) => (
            <div key={text} style={{ display: "flex" }}>
              <span style={runColor ? { color: runColor } : undefined}>{text}</span>
              {trail && <span>{trail}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>,
    size,
  );
}
