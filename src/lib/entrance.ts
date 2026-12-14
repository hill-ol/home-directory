import type { Position } from "@/lib/desktop-layout";

// Seconds. The hero goes first, and the icons wait for it to settle.
export const ENTER = {
    name: 0,
    intro: 0.15,
    icons: 0.45,
    stack: 0.6,
    orgs: 0.75,
} as const;

const RIPPLE = 1.5;
const CENTRE = 50;

// Icons further from the centre text come in later.
export function iconDelay(at: Position): number {
    const dx = parseFloat(at.left) - CENTRE;
    const dy = parseFloat(at.top) - CENTRE;
    return ENTER.icons + (Math.hypot(dx, dy) / 100) * RIPPLE;
}
