"use client";

import { useContent } from "@/components/providers/ContentProvider";
import { useEntrance } from "@/components/desktop/HomeEntrance";
import { HERO_FONT_SIZE, ICON_Z } from "@/lib/desktop-layout";
import { ENTER } from "@/lib/entrance";
import { color, text } from "@/lib/theme";
import { intro } from "@/lib/content/bio-text";

const variants = {
    desktop: { nameSize: HERO_FONT_SIZE, nameLineHeight: 1.05, gap: "12px", introWidth: "420px", zIndex: ICON_Z.hero, paddingTop: 0 },
    mobile: { nameSize: "44px", nameLineHeight: 1, gap: "10px", introWidth: "320px", zIndex: undefined, paddingTop: "16px" },
} as const;

export default function Hero({ variant = "desktop" }: { variant?: keyof typeof variants }) {
    const { bio } = useContent();
    const nameEnter = useEntrance(ENTER.name);
    const introEnter = useEntrance(ENTER.intro);
    const v = variants[variant];

    return (
        <div style={{
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: v.gap,
            paddingTop: v.paddingTop,
            zIndex: v.zIndex,
        }}>
            <h1 className={nameEnter.className} style={{
                ...text.heading,
                fontSize: v.nameSize,
                color: color.ink,
                lineHeight: v.nameLineHeight,
                margin: 0,
                ...nameEnter.style,
            }}>{bio.name}</h1>
            <p className={introEnter.className} style={{
                ...text.body,
                color: color.inkSecondary,
                maxWidth: v.introWidth,
                margin: 0,
                ...introEnter.style,
            }}>{intro(bio)}</p>
        </div>
    );
}
