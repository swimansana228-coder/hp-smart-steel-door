import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.companyName} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Branded 1200x630 Open Graph & Twitter social sharing card rendered on the
 * server matching our black, white, brushed-silver, and industrial-orange identity.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0A0C0F",
          color: "#F4F6F9",
          padding: "64px 72px",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          borderBottom: "10px solid #EA580C",
        }}
      >
        {/* Top Eyebrow Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "36px",
                height: "4px",
                backgroundColor: "#EA580C",
              }}
            />
            <span
              style={{
                fontSize: "22px",
                color: "#C2CAD6",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {siteConfig.tagline}
            </span>
          </div>

          <span style={{ fontSize: "20px", color: "#8B94A3" }}>
            Yakkatuwa · Sri Lanka
          </span>
        </div>

        {/* Center Brand & Services */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
            }}
          >
            {siteConfig.companyName}
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#C2CAD6",
              maxWidth: "960px",
            }}
          >
            Custom Steel Lorry Bodies, Aluminium Lorry Bodies &amp; Framed
            Bathroom Doors — fabricated with in-house metal bending and
            assembly.
          </div>
        </div>

        {/* Bottom 3-Division Ledger */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: "28px",
          }}
        >
          <div style={{ display: "flex", gap: "16px" }}>
            {siteConfig.divisions.map((d) => (
              <div
                key={d.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "10px 18px",
                  borderRadius: "8px",
                  backgroundColor: "#12151B",
                  border: "1px solid rgba(255,255,255,0.14)",
                  fontSize: "20px",
                  color: "#EFF1F5",
                }}
              >
                {d.title}
              </div>
            ))}
          </div>
          <span style={{ fontSize: "22px", color: "#FB7136", fontWeight: 600 }}>
            {siteConfig.contact.telephone}
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
