// Geometry of the desktop canvas. Pure, so the server and the studio editor share it.

export type Position = { top: string; left: string };
type Box = { x: number; y: number; w: number; h: number };
type Size = { width: number; height: number };

// Placement is judged at a typical laptop size; positions are stored as percentages.
export const REFERENCE: Size = { width: 1440, height: 900 };
export const RESUME_DEFAULT: Position = { top: "15%", left: "47%" };

export type ItemKind = "project" | "stack" | "org" | "resume";

export type LayoutItem = {
    id: string;
    kind: ItemKind;
    key: string;
    label: string;
    at?: Position;
};

const GAP = 24;

// Icon and label sizes in px, matching FolderIcon, IconTile + HoverLabel, and ResumeIcon.
const SIZES: Record<ItemKind, { w: number; h: number; char: number }> = {
    project: { w: 96, h: 100, char: 6.6 },
    stack: { w: 44, h: 62, char: 6 },
    org: { w: 44, h: 62, char: 6 },
    resume: { w: 44, h: 72, char: 6.6 },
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

export function heroBox(name: string, canvas: Size): Box {
    const fontSize = Math.min(88, Math.max(48, canvas.width * 0.07));
    const w = Math.max(name.length * fontSize * 0.55, 340) + 40;
    const h = 220;
    return { x: canvas.width / 2 - w / 2, y: (canvas.height + 48) / 2 - h / 2, w, h };
}

export function layoutItems(content: {
    projects: { slug: string; filename: string; home?: Position }[];
    stack: { label: string; desktop: Position }[];
    orgs: { label: string; desktop: Position }[];
    resume: { display: string; desktop?: Position };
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

// Boxes for the hero and every placed item except `skip`.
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

// The clear spot furthest from everything, edges included, so a new item lands in open space.
export function findFreeSpot(item: LayoutItem, others: Box[], canvas: Size = REFERENCE): Position {
    let best: { at: Position; score: number } | null = null;

    for (let top = 10; top <= 86; top++) {
        for (let left = 2; left <= 92; left++) {
            const at = { top: `${top}%`, left: `${left}%` };
            const box = itemBox(item, at, canvas);
            const edge = Math.min(
                box.x,
                box.y - 48,
                canvas.width - (box.x + box.w),
                canvas.height - (box.y + box.h),
            );

            if (edge < 0 || collides(box, others)) continue;

            const score = Math.min(edge, ...others.map((o) => distance(box, o)));
            if (!best || score > best.score) best = { at, score };
        }
    }

    return best?.at ?? { top: "86%", left: "2%" };
}

// A spot for every item with no position, one after another so they avoid each other too.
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
