import "server-only";
import * as simpleIcons from "simple-icons";
import type { SimpleIcon } from "simple-icons";
import type { StoredStackItem } from "@/lib/content/schemas";
import { capitalize } from "@/lib/strings";

type ResolvedStackItem = StoredStackItem & { path: string; hex: string };

const icons = simpleIcons as unknown as Record<string, SimpleIcon | undefined>;

function iconExportName(slug: string): string {
    return `si${capitalize(slug)}`;
}

function findIcon(slug: string): SimpleIcon | undefined {
    return icons[iconExportName(slug)];
}

export function resolveStackIcons(
    stored: StoredStackItem[],
): ResolvedStackItem[] {
    return stored.map((item) => {
        const icon = findIcon(item.iconSlug);

        if (!icon) throw new Error(`simple-icons has no icon "${item.iconSlug}".`);
        return { ...item, path: icon.path, hex: `#${icon.hex}` };
    });
}