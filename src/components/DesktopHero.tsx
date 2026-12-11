"use client";

import { useContent } from "@/components/ContentProvider";
import { color, font } from "@/lib/theme";

// The name and intro at the centre of the desktop canvas. Shared with /studio/desktop.
export default function DesktopHero() {
    const { bio, intro } = useContent();

    return (
        <div style={{
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
            zIndex: 10,
        }}>
            <h1 style={{
                fontFamily: font.display,
                fontSize: "clamp(48px, 7vw, 88px)",
                fontWeight: 400, color: color.ink,
                lineHeight: 1.05, letterSpacing: "-0.02em", margin: 0,
            }}>{bio.name}</h1>
            <p style={{
                fontFamily: font.body,
                fontSize: "13px", fontWeight: 300,
                color: color.inkSecondary, lineHeight: 1.7,
                maxWidth: "340px", margin: 0,
            }}>{intro}</p>
        </div>
    );
}
