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
    /*
     * The accent for type. Same hue family as pink, dark enough to clear
     * WCAG AA at small sizes: 7.66:1 on cream, 8.36:1 on the card, 8.93:1 on
     * white, against the 4.5:1 floor. pink itself is only 1.61:1 on cream, so
     * it belongs on surfaces and illustrations, never on text.
     */
    pinkText: "#7A2D5A",

    /*
     * A surface recessed behind or beneath content: photo placeholders before
     * they load, the coursework binder's depth layers, a scrollbar track.
     *
     * Consolidated from three near-identical warm greys (#E8E4DC, #EDE8DF,
     * #E8E3D8) that sat within CIELAB deltaE 2.1 of each other, close enough
     * that nothing was distinguishing them.
     */
    surfaceSunken: "#E8E4DC",
    /** Diagram rules, faint labels, and the resting passport stamp fill. */
    rule: "#D3CEC9",
} as const;


export const line = {
    divider: "rgba(28,25,23,0.06)",
    tile: "rgba(28,25,23,0.08)",
    card: "rgba(28,25,23,0.10)",
    pill: "rgba(28,25,23,0.20)",
    wash: "rgba(28,25,23,0.04)",
} as const;

export const surface = {
    panel: "rgba(242,237,228,0.92)",
    bar: "rgba(242,237,228,0.95)",
    scrim: "rgba(242,237,228,0.45)",
    scrimClear: "rgba(242,237,228,0)",
} as const;

export const shade = {
    light: "rgba(28,25,23,0.45)",
    heavy: "rgba(28,25,23,0.88)",
} as const;

export const onAccent = {
    muted: "rgba(255,255,255,0.7)",
    scrim: "rgba(255,255,255,0.25)",
    scrimHover: "rgba(255,255,255,0.4)",
} as const;

export function hairline(lineColor: string): string {
    return `0.5px solid ${lineColor}`;
}

export const font = {
    display: "var(--font-heading)",
    body: "var(--font-body)",
} as const;

/*
 * Type sizes, named by role rather than by size. Pick the role an element
 * plays (chrome is a label, short reading text is meta) and the size follows.
 */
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
    h1: { ...heading, fontSize: size.h1 },
    title: { ...heading, fontSize: size.title },
    h2: { ...heading, fontSize: size.h2 },
    h3: { ...heading, fontSize: size.h3 },
    body: {
        fontFamily: font.body,
        fontWeight: 400,
        fontSize: size.body,
        lineHeight: 1.5,
        maxWidth: "75ch",
    },
    meta: { fontFamily: font.body, fontSize: size.meta },
    label: { fontFamily: font.body, fontSize: size.label },
    caption: { fontFamily: font.body, fontSize: size.caption },
} as const;

/* Corner radii by role. A card inside a panel stays less rounded than it. */
export const radius = {
    control: "2px",
    small: "4px",
    card: "8px",
    panel: "12px",
    pill: "999px",
    round: "50%",
} as const;