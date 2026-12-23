import type { KeyboardEvent } from "react";

import type { Semester } from "@/lib/content/schemas";
import { color } from "@/lib/theme";
import { wrap } from "@/lib/math";

export type CourseworkVariant = "mobile" | "desktop";

export type TabEntry = Pick<Semester, "id" | "label" | "color" | "darkColor">;

export const COVER: TabEntry = {
    id: "cover",
    label: "Cover",
    color: color.surfaceSunken,
    darkColor: color.rule,
};

export const TINT = { margin: 0.31, rest: 0.44, hover: 0.58 } as const;

export interface SemesterTabsProps {
    entries: TabEntry[];
    activeId: string;
    onSelect: (id: string) => void;
    variant: CourseworkVariant;
}

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function panelId(variant: CourseworkVariant): string {
    return `coursework-panel-${variant}`;
}

export function tabId(variant: CourseworkVariant, id: string): string {
    return `coursework-tab-${variant}-${id}`;
}

export function tabProps({ entries, activeId, onSelect, variant }: SemesterTabsProps, entry: TabEntry) {
    const selected = entry.id === activeId;

    return {
        type: "button" as const,
        role: "tab" as const,
        id: tabId(variant, entry.id),
        "aria-selected": selected,
        "aria-controls": panelId(variant),
        tabIndex: selected ? 0 : -1,
        onClick: () => onSelect(entry.id),
        onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
            const last = entries.length - 1;
            const index = entries.findIndex((e) => e.id === entry.id);
            const target =
                event.key === "Home" ? 0
                : event.key === "End" ? last
                : Object.hasOwn(STEP, event.key) ? wrap(index + STEP[event.key], entries.length)
                : null;
            if (target === null) return;

            event.preventDefault();
            onSelect(entries[target].id);
            document.getElementById(tabId(variant, entries[target].id))?.focus();
        },
    };
}