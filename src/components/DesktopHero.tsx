"use client";

import { useContent } from "@/components/ContentProvider";
import { useEntrance } from "@/components/HomeEntrance";
import { ENTER } from "@/lib/entrance";
import { color, font } from "@/lib/theme";

// The name and intro at the centre of the desktop canvas. Shared with /studio/desktop.
export default function DesktopHero() {
    const { bio, intro } = useContent();
    const nameEnter = useEntrance(ENTER.name);
    const introEnter = useEntrance(ENTER.intro);

    return (
        <div style={{
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
            zIndex: 10,
        }}>
            <h1 className={nameEnter.className} style={{
                fontFamily: font.display,
                fontSize: "clamp(48px, 7vw, 88px)",
                fontWeight: 400, color: color.ink,
                lineHeight: 1.05, letterSpacing: "-0.02em", margin: 0,
                ...nameEnter.style,
            }}>{bio.name}</h1>
            <p className={introEnter.className} style={{
                fontFamily: font.body,
                fontSize: "13px", fontWeight: 300,
                color: color.inkSecondary, lineHeight: 1.7,
                maxWidth: "340px", margin: 0,
                ...introEnter.style,
            }}>{intro}</p>
        </div>
    );
}
