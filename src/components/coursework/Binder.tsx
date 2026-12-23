import type { ReactNode } from "react";

import { color, hairline, line, onAccent, radius } from "@/lib/theme";

const RIGHT_ROUNDED = `0 ${radius.card} ${radius.card} 0`;
const SPINE_WIDTH = 28;
const MIN_HEIGHT = "640px";

function DepthLayer({ offset }: { offset: number }) {
    return (
        <div
            style={{
                position: "absolute",
                top: `${offset}px`,
                left: `${SPINE_WIDTH}px`,
                right: `-${offset - 1}px`,
                bottom: `-${offset}px`,
                backgroundColor: color.surfaceSunken,
                borderRadius: RIGHT_ROUNDED,
                zIndex: 0,
            }}
        />
    );
}

export default function Binder({ tabs, children }: { tabs: ReactNode; children: ReactNode }) {
    return (
        <div style={{ position: "relative", zIndex: 0, display: "flex", alignItems: "stretch" }}>
            <div
                style={{
                    position: "absolute",
                    inset: "0 -5px -6px 0",
                    zIndex: -1,
                    borderRadius: radius.card,
                    boxShadow: "0 8px 32px rgba(28,25,23,0.13), 0 2px 8px rgba(28,25,23,0.07)",
                }}
            />
            <div
                style={{
                    width: `${SPINE_WIDTH}px`,
                    flexShrink: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "32px",
                    background: `linear-gradient(90deg, ${color.pinkDark}, ${color.pink})`,
                    borderRadius: `${radius.card} 0 0 ${radius.card}`,
                }}
            >
                {[0, 1, 2].map((i) => (
                    <div
                        key={i}
                        style={{
                            width: "15px",
                            height: "15px",
                            borderRadius: radius.round,
                            border: `2px solid ${onAccent.muted}`,
                            backgroundColor: onAccent.faint,
                        }}
                    />
                ))}
            </div>

            <DepthLayer offset={6} />
            <DepthLayer offset={3} />

            <div
                style={{
                    position: "relative",
                    zIndex: 1,
                    flex: 1,
                    minHeight: MIN_HEIGHT,
                    backgroundColor: color.card,
                    border: hairline(line.card),
                    borderLeft: "none",
                    borderRadius: RIGHT_ROUNDED,
                }}
            >
                <div style={{ position: "relative", minHeight: MIN_HEIGHT, overflow: "hidden", borderRadius: RIGHT_ROUNDED }}>
                    {children}
                </div>
                {tabs}
            </div>
        </div>
    );
}