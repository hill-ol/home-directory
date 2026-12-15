/*
 * Where each stamp sits in the readme's desktop scatter. Fixed.
 */
export type StampPlacement = { top: string; left: string; rotation: string };

export const STAMP_LAYOUT: Record<string, StampPlacement> = {
    London: { top: "0px", left: "70px", rotation: "-6deg" },
    Oakland: { top: "70px", left: "200px", rotation: "5deg" },
    Budapest: { top: "200px", left: "75px", rotation: "-4deg" },
    Boston: { top: "320px", left: "190px", rotation: "4deg" },
};

const UNPLACED: StampPlacement = { top: "0px", left: "0px", rotation: "0deg" };

export function placementOf(city: string): StampPlacement {
    return STAMP_LAYOUT[city] ?? UNPLACED;
}