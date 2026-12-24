import type { Position } from "@/lib/content/schemas";

export const RESUME_DEFAULT: Position = { top: "15%", left: "47%" };

export const MENU_BAR_CLEARANCE = 48;

const HERO = { min: 48, vw: 7, max: 88 };
export const HERO_FONT_SIZE = `clamp(${HERO.min}px, ${HERO.vw}vw, ${HERO.max}px)`;

export const ICON_SIZE = {
    folder: { width: 96, height: 78 },
    tile: 44,
    pdf: { width: 44, height: 52 },
    mark: 22,
};

export const ICON_Z = { stack: 5, icon: 6, hero: 10 } as const;

export const ICON_HOVER = { icon: 1.06, tile: 1.08 } as const;
