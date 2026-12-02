import type { CSSProperties, ReactNode } from "react";

function Solid({ width, height, depth, className = "", children }: {
  width: number; height: number; depth: number; className?: string; children?: ReactNode;
}) {
  const style = { "--w": `${width}px`, "--h": `${height}px`, "--d": `${depth}px` } as CSSProperties;
  return (
    <div className={`journey-solid ${className}`} style={style}>
      <div className="solid-front">{children}</div>
      <div className="solid-back" /><div className="solid-left" />
      <div className="solid-right" /><div className="solid-top" /><div className="solid-bottom" />
    </div>
  );
}

/** Locally authored geometry. Decorative; the full story lives in the adjacent HTML. */
export function JourneyModel({ chapter }: { chapter: string }) {
  switch (chapter) {
    case "grafica":
      return <div className="artifact artifact-print">
        <Solid width={200} height={250} depth={14} className="print-sheet">
          <span className="print-mark">Aa<span>↗</span></span>
          <span className="print-rule" /><span className="print-label">FORMA / COLORE</span>
          <span className="print-swatches"><i /><i /><i /></span>
          <span className="print-edition">PALERMO · 2019</span>
        </Solid>
        <Solid width={200} height={250} depth={8} className="print-backing" />
      </div>;
    case "glovo":
      return <div className="artifact artifact-bag">
        <Solid width={180} height={205} depth={90} className="delivery-bag">
          <span className="bag-route">↗</span><span className="bag-label">PALERMO</span>
          <span className="bag-pocket" />
        </Solid>
        <Solid width={190} height={30} depth={100} className="bag-lid" />
        <div className="bag-handle" />
      </div>;
    case "esercito":
      return <div className="artifact artifact-compass">
        <Solid width={205} height={205} depth={38} className="compass-case">
          <div className="compass-dial"><span className="compass-north">N</span><span className="compass-south">S</span><i className="compass-needle" /><span className="compass-pin" /></div>
        </Solid>
        <div className="compass-loop" />
      </div>;
    case "its":
      return <div className="artifact artifact-laptop">
        <Solid width={230} height={155} depth={14} className="laptop-screen">
          <span className="terminal-heading">valerio / hello.tsx</span>
          <span className="terminal-code">&lt;Hello<br /><em>  world</em><br />/&gt;</span>
          <span className="terminal-cursor" />
        </Solid>
        <Solid width={250} height={155} depth={10} className="laptop-base"><span className="laptop-keys" /><span className="laptop-trackpad" /></Solid>
      </div>;
    case "pdm":
      return <div className="artifact artifact-app">
        <Solid width={235} height={190} depth={14} className="app-window">
          <span className="window-chrome"><i /><i /><i /></span>
          <span className="window-sidebar" /><span className="window-title">Dashboard</span>
          <span className="window-stats"><i /><i /><i /></span>
          <span className="window-rows"><i /><i /><i /><i /></span>
        </Solid>
        <Solid width={108} height={76} depth={12} className="app-floating"><span>React</span><strong>↗</strong></Solid>
      </div>;
    default:
      return <div className="artifact artifact-pitch">
        <Solid width={250} height={185} depth={24} className="pitch-ground"><span className="pitch-lines"><i /><b /><em /></span></Solid>
        <div className="pitch-ball"><i /><i /><i /><span>⬟</span></div>
        <Solid width={100} height={58} depth={12} className="pitch-score"><span>MatchPro</span><strong>5 : 5</strong></Solid>
      </div>;
  }
}
