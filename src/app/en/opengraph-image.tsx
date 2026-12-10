import { OG_SIZE, renderOgImage } from "@/lib/og-image";

export const alt = "Álvaro Andrade, Computer Engineering and full-stack development";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage("en");
}
