import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { content, type Locale } from "@/i18n/content";

export const OG_SIZE = { width: 1200, height: 630 };

const BG = "#0a0f1d";
const PANEL = "#0f1526";
const BORDER = "#1e293b";
const FG = "#e2e8f0";
const MUTED = "#94a3b8";
const ACCENT = "#34d399";

const SHORT_LABELS: Record<Locale, [string, string, string]> = {
  pt: ["notas fiscais", "obras", "pessoas usando"],
  en: ["invoices", "sites", "people using it"],
};

const font = (file: string) => readFile(join(process.cwd(), "src/assets/fonts", file));

// Link preview: name, role, the live numbers from the production system and
// the credentials, in the same colors and typefaces as the site's dark theme.
// Rendered once at build time, so reading the font files costs nothing per visit.
export async function renderOgImage(locale: Locale) {
  const [display500, display700, mono500] = await Promise.all([
    font("SpaceGrotesk-500.ttf"),
    font("SpaceGrotesk-700.ttf"),
    font("JetBrainsMono-500.ttf"),
  ]);
  const { personal, productionSnapshot, ui } = content[locale];
  const [firstName, ...rest] = personal.name.split(" ");
  const numberFormat = new Intl.NumberFormat(locale === "pt" ? "pt-BR" : "en-US");
  const [invoices, , sites, people] = productionSnapshot.rows.map((r) => numberFormat.format(r.value));
  const labels = SHORT_LABELS[locale];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: BG,
          backgroundImage: `radial-gradient(circle at 1px 1px, ${BORDER} 1.5px, transparent 0)`,
          backgroundSize: "28px 28px",
          color: FG,
          fontFamily: "Space Grotesk",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: FG }}>
          alv<span style={{ color: ACCENT }}>.dev</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, letterSpacing: -2, lineHeight: 1 }}>
            <span>{firstName}&nbsp;</span>
            <span style={{ color: ACCENT }}>{rest.join(" ")}</span>
          </div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 34, color: MUTED }}>{ui.og.role}</div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 40,
              padding: "22px 28px",
              border: `2px solid ${BORDER}`,
              borderRadius: 16,
              backgroundColor: PANEL,
              fontSize: 24,
              fontFamily: "JetBrains Mono",
            }}
          >
            <div style={{ display: "flex", color: MUTED }}>
              <span style={{ color: ACCENT }}>$&nbsp;</span>
              {ui.og.statusCommand}
            </div>
            <div style={{ display: "flex", marginTop: 10, color: FG }}>
              <span style={{ color: ACCENT, fontWeight: 700 }}>{invoices}</span>
              <span>&nbsp;{labels[0]}&nbsp;·&nbsp;</span>
              <span style={{ color: ACCENT, fontWeight: 700 }}>{sites}</span>
              <span>&nbsp;{labels[1]}&nbsp;·&nbsp;</span>
              <span style={{ color: ACCENT, fontWeight: 700 }}>{people}</span>
              <span>&nbsp;{labels[2]}</span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 24, color: MUTED }}>{ui.og.credentials}</div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Space Grotesk", data: display500, weight: 500, style: "normal" },
        { name: "Space Grotesk", data: display700, weight: 700, style: "normal" },
        { name: "JetBrains Mono", data: mono500, weight: 500, style: "normal" },
      ],
    },
  );
}
