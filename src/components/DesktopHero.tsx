"use client";

import { useContent } from "@/components/ContentProvider";
import { useEntrance } from "@/components/HomeEntrance";
import { HERO_FONT_SIZE } from "@/lib/desktop-layout";
import { ENTER } from "@/lib/entrance";
import { color, text } from "@/lib/theme";
import { intro } from "@/lib/bio-text";

// The name and intro at the centre of the desktop canvas. Shared with /studio/desktop.
export default function DesktopHero() {
    const { bio } = useContent();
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
                ...text.heading,
                fontSize: HERO_FONT_SIZE,
                color: color.ink,
                lineHeight: 1.05, margin: 0,
                ...nameEnter.style,
            }}>{bio.name}</h1>
            <p className={introEnter.className} style={{
                ...text.body,
                color: color.inkSecondary,
                maxWidth: "420px", margin: 0,
                ...introEnter.style,
            }}>{intro(bio)}</p>
        </div>
    );
}
