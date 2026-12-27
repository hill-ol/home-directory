import type { CSSProperties } from "react";

export const color = {
    cream: "#F2EDE4",
    card: "#FAF7F2",

    ink: "#1C1917",
    inkSecondary: "#6B6560",
    inkMuted: "#A89E99",

    pink: "#F0A8CF",
    pinkDark: "#D47BAD",
    pinkLight: "#F5BADB",
    pinkDeep: "#C966A0",
    pinkText: "#7A2D5A",

    surfaceSunken: "#E8E4DC",
    rule: "#D3CEC9",
    white: "#FFFFFF",
} as const;

export function alpha(hex: string, opacity: number): string {
    const rgb = parseInt(hex.slice(1), 16);
    return `rgba(${rgb >> 16},${(rgb >> 8) & 255},${rgb & 255},${opacity})`;
}

export const accent = {
    pink: { fill: color.pink, dark: color.pinkDark },
    rose: { fill: color.pinkDark, dark: "#A8547E" },
    lavender: { fill: "#C8B8E8", dark: "#9B84C8" },
    mint: { fill: "#A8D4C8", dark: "#6AAFA0" },
    peach: { fill: "#F5C8A0", dark: "#D4926A" },
} as const;

export type Accent = keyof typeof accent;
export type AccentPair = { fill: string; dark: string };

export const line = {
    divider: alpha(color.ink, 0.06),
    tile: alpha(color.ink, 0.08),
    card: alpha(color.ink, 0.10),
    pill: alpha(color.ink, 0.20),
} as const;

export const surface = {
    panel: alpha(color.cream, 0.92),
    bar: alpha(color.cream, 0.95),
    scrim: alpha(color.cream, 0.45),
    scrimClear: alpha(color.cream, 0),
} as const;

export const shade = {
    light: alpha(color.ink, 0.45),
    heavy: alpha(color.ink, 0.88),
} as const;

export const shadow = {
    menu: `0 8px 32px ${alpha(color.ink, 0.18)}, 0 2px 8px ${alpha(color.ink, 0.08)}`,
    dialog: `0 24px 80px ${alpha(color.ink, 0.22)}, 0 4px 16px ${alpha(color.ink, 0.08)}`,
} as const;

export const layer = {
    window: 30,
    scrim: 40,
    chrome: 50,
    overlay: 100,
    dialog: 200,
    menu: 300,
} as const;

export const onAccent = {
    muted: alpha(color.white, 0.7),
    scrim: alpha(color.white, 0.25),
    scrimHover: alpha(color.white, 0.4),
    faint: alpha(color.white, 0.15),
} as const;

export function hairline(lineColor: string): string {
    return `0.5px solid ${lineColor}`;
}

export const font = {
    display: "var(--font-heading)",
    body: "var(--font-body)",
} as const;

export const size = {
    caption: "11px",
    label: "13px",
    meta: "15px",
    body: "17px",
    h3: "19px",
    h2: "clamp(24px, 3vw, 28px)",
    title: "36px",
    h1: "clamp(36px, 5vw, 56px)",
} as const;

const heading = {
    fontFamily: font.display,
    fontWeight: 400,
    letterSpacing: "-0.01em",
} as const;

export const text = {
    heading,
    h1: { ...heading, fontSize: size.h1, lineHeight: 1.1 },
    title: { ...heading, fontSize: size.title, lineHeight: 1.1 },
    h2: { ...heading, fontSize: size.h2, lineHeight: 1.2 },
    h3: { ...heading, fontSize: size.h3 },
    body: {
        fontFamily: font.body,
        fontWeight: 400,
        fontSize: size.body,
        lineHeight: 1.5,
        maxWidth: "75ch",
    },
    meta: { fontFamily: font.body, fontSize: size.meta, lineHeight: 1.5 },
    label: { fontFamily: font.body, fontSize: size.label },
    caption: { fontFamily: font.body, fontSize: size.caption },
} as const;

export const radius = {
    control: "2px",
    small: "4px",
    card: "8px",
    panel: "12px",
    pill: "999px",
    round: "50%",
} as const;

export const speed = { quick: 0.15, hover: 0.2, settle: 0.3, fade: 0.45 } as const;

export function transition(properties: string | string[], step: keyof typeof speed = "hover"): string {
    return [properties].flat().map((property) => `${property} ${speed[step]}s ease`).join(", ");
}

export const media = {
    md: "(min-width: 768px)",
    belowMd: "(max-width: 767px)",
};

export const buttonReset = {
    padding: 0,
    border: "none",
    background: "none",
    cursor: "pointer",
    font: "inherit",
    textAlign: "left",
} as const satisfies CSSProperties;
