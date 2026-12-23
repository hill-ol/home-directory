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

export function findIcon(slug: string): SimpleIcon | undefined {
    return icons[iconExportName(slug)];
}

export function resolveStackIcons(
    stored: StoredStackItem[],
): ResolvedStackItem[] {
    return stored.flatMap((item) => {
        const icon = findIcon(item.iconSlug);

        if (!icon) {
            console.warn(`Unknown simple-icons slug "${item.iconSlug}".`);
            return [];
        }

        return [{ ...item, path: icon.path, hex: `#${icon.hex}` }];
    });
}