export const STAMP_CITIES = ["London", "Oakland", "Budapest", "Boston"] as const;

export type StampCity = (typeof STAMP_CITIES)[number];

type StampPlacement = { top: string; left: string; rotation: number };

export const STAMP_LAYOUT: Record<StampCity, StampPlacement> = {
    London: { top: "0px", left: "70px", rotation: -6 },
    Oakland: { top: "70px", left: "200px", rotation: 5 },
    Budapest: { top: "200px", left: "75px", rotation: -4 },
    Boston: { top: "320px", left: "190px", rotation: 4 },
};

export function placementOf(city: StampCity): StampPlacement {
    return STAMP_LAYOUT[city];
}
