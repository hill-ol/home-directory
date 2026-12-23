import type { ContactLink, Org, Position, Project, StoredStackItem } from "@/lib/content/schemas";

type Box = { x: number; y: number; w: number; h: number };
type Size = { width: number; height: number };

export const REFERENCE: Size = { width: 1440, height: 900 };
export const RESUME_DEFAULT: Position = { top: "15%", left: "47%" };

export type ItemKind = "project" | "stack" | "org" | "resume";

type LayoutItem = {
    id: string;
    kind: ItemKind;
    key: string;
    label: string;
    at?: Position;
};

const GAP = 24;

const SCAN = { top: { from: 10, to: 86 }, left: { from: 2, to: 92 } };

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

export const ICON_HOVER = { icon: 1.06, tile: 1.08, transition: "transform 0.2s ease" } as const;

const SIZES: Record<ItemKind, { w: number; h: number; char: number }> = {
    project: { w: ICON_SIZE.folder.width, h: ICON_SIZE.folder.height + 22, char: 6.6 },
    stack: { w: ICON_SIZE.tile, h: ICON_SIZE.tile + 18, char: 6 },
    org: { w: ICON_SIZE.tile, h: ICON_SIZE.tile + 18, char: 6 },
    resume: { w: ICON_SIZE.pdf.width, h: ICON_SIZE.pdf.height + 20, char: 6.6 },
};

const pct = (value: string) => parseFloat(value) / 100;

export function itemBox(item: Pick<LayoutItem, "kind" | "label">, at: Position, canvas: Size): Box {
    const size = SIZES[item.kind];
    return {
        x: pct(at.left) * canvas.width,
        y: pct(at.top) * canvas.height,
        w: Math.max(size.w, item.label.length * size.char),
        h: size.h,
    };
}

function heroBox(name: string, canvas: Size): Box {
    const fontSize = Math.min(HERO.max, Math.max(HERO.min, (canvas.width * HERO.vw) / 100));
    const w = Math.max(name.length * fontSize * 0.55, 340) + 40;
    const h = 220;
    return { x: canvas.width / 2 - w / 2, y: (canvas.height + MENU_BAR_CLEARANCE) / 2 - h / 2, w, h };
}

export function layoutItems(content: {
    projects: Pick<Project, "slug" | "filename" | "home">[];
    stack: Pick<StoredStackItem, "label" | "desktop">[];
    orgs: Pick<Org, "label" | "desktop">[];
    resume: Pick<ContactLink, "display" | "desktop">;
}): LayoutItem[] {
    return [
        ...content.projects.map((p) => ({
            id: `project:${p.slug}`, kind: "project" as const, key: p.slug, label: p.filename, at: p.home,
        })),
        ...content.stack.map((s) => ({
            id: `stack:${s.label}`, kind: "stack" as const, key: s.label, label: s.label, at: s.desktop,
        })),
        ...content.orgs.map((o) => ({
            id: `org:${o.label}`, kind: "org" as const, key: o.label, label: o.label, at: o.desktop,
        })),
        {
            id: "resume", kind: "resume", key: "resume", label: content.resume.display,
            at: content.resume.desktop ?? RESUME_DEFAULT,
        },
    ];
}

function overlap(a: Box, b: Box): boolean {
    return (
        a.x < b.x + b.w + GAP &&
        b.x < a.x + a.w + GAP &&
        a.y < b.y + b.h + GAP &&
        b.y < a.y + a.h + GAP
    );
}

export function collides(box: Box, others: Box[]): boolean {
    return others.some((other) => overlap(box, other));
}

function distance(a: Box, b: Box): number {
    const dx = Math.max(0, b.x - (a.x + a.w), a.x - (b.x + b.w));
    const dy = Math.max(0, b.y - (a.y + a.h), a.y - (b.y + b.h));
    return Math.hypot(dx, dy);
}

export function boxesExcept(
    items: LayoutItem[],
    heroName: string,
    canvas: Size,
    positions: Record<string, Position | undefined> = {},
    skip?: string,
): Box[] {
    const boxes = [heroBox(heroName, canvas)];
    for (const item of items) {
        const at = positions[item.id] ?? item.at;
        if (item.id !== skip && at) boxes.push(itemBox(item, at, canvas));
    }
    return boxes;
}

function findFreeSpot(item: LayoutItem, others: Box[], canvas: Size = REFERENCE): Position {
    let best: { at: Position; score: number } | null = null;

    for (let top = SCAN.top.from; top <= SCAN.top.to; top++) {
        for (let left = SCAN.left.from; left <= SCAN.left.to; left++) {
            const at = { top: `${top}%`, left: `${left}%` };
            const box = itemBox(item, at, canvas);
            const edge = Math.min(
                box.x,
                box.y - MENU_BAR_CLEARANCE,
                canvas.width - (box.x + box.w),
                canvas.height - (box.y + box.h),
            );

            if (edge < 0 || collides(box, others)) continue;

            const score = Math.min(edge, ...others.map((o) => distance(box, o)));
            if (!best || score > best.score) best = { at, score };
        }
    }

    return best?.at ?? { top: `${SCAN.top.to}%`, left: `${SCAN.left.from}%` };
}

export function placeMissing(items: LayoutItem[], heroName: string, canvas: Size = REFERENCE) {
    const others = boxesExcept(items, heroName, canvas);
    const placed = new Map<string, Position>();

    for (const item of items) {
        if (item.at) continue;
        const at = findFreeSpot(item, others, canvas);
        placed.set(item.id, at);
        others.push(itemBox(item, at, canvas));
    }

    return placed;
}