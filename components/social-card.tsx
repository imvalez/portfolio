import { profile } from "@/lib/content";

export function SocialCard() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#080d18",
        color: "#edf2fa",
        padding: "62px 72px",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 24,
          color: "#a4b2ca",
        }}
      >
        <span>{profile.domain}</span>
        <span>Palermo, Italia</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 92, lineHeight: 1, letterSpacing: -5 }}>
          {profile.name}
        </div>
        <div style={{ fontSize: 36, color: "#a4b2ca" }}>{profile.headline}</div>
      </div>
      <div style={{ display: "flex", fontSize: 22, color: "#9bc0ff" }}>
        Progetti · Percorso · Contatti
      </div>
    </div>
  );
}
