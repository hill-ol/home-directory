"use server";

import { getContentForWrite } from "@/lib/content";
import { setContent } from "@/lib/content/write";
import { attempt, type SaveResult } from "@/lib/content/save-result";
import type { Position } from "@/lib/content/schemas";

// Rows are written one at a time, so a refusal part way leaves the earlier rows saved.
export async function saveDesktopLayout(
    changes: Record<string, Position>,
): Promise<SaveResult> {
    const moved = (id: string) => changes[id];

    return attempt(async () => {
        const [projects, stack, orgs, contact] = await Promise.all([
            getContentForWrite("projects"),
            getContentForWrite("stack"),
            getContentForWrite("orgs"),
            getContentForWrite("contact"),
        ]);

        if (projects.some((p) => moved(`project:${p.slug}`))) {
            await setContent(
                "projects",
                projects.map((p) => {
                    const at = moved(`project:${p.slug}`);
                    return at ? { ...p, home: at } : p;
                }),
            );
        }

        if (stack.some((s) => moved(`stack:${s.label}`))) {
            await setContent(
                "stack",
                stack.map((s) => ({ ...s, desktop: moved(`stack:${s.label}`) ?? s.desktop })),
            );
        }

        if (orgs.some((o) => moved(`org:${o.label}`))) {
            await setContent(
                "orgs",
                orgs.map((o) => ({ ...o, desktop: moved(`org:${o.label}`) ?? o.desktop })),
            );
        }

        if (moved("resume")) {
            await setContent("contact", {
                ...contact,
                resume: { ...contact.resume, desktop: moved("resume") },
            });
        }

        return { ok: true };
    });
}
