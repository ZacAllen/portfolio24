import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/*
 * iOS fills transparent pixels with black and applies its own corner mask, so
 * the round logo is placed on an opaque square in the brand's deep color
 * rather than shipped as-is like icon.png.
 */

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const logo = await readFile(join(process.cwd(), "public/assets/img/logolight.png"));

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#152c38",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img> only */}
      <img src={`data:image/png;base64,${logo.toString("base64")}`} width={150} height={150} alt="" />
    </div>,
    size,
  );
}
