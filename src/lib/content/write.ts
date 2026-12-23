import "server-only";
import { updateTag } from "next/cache";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth/server";
import { findIcon } from "@/lib/content/stack-icons";
import { CONTENT_TAG, getContentForWrite } from "@/lib/content";
import { validateContent, type ContentKey, type ContentMap } from "@/lib/content/schemas";

function orphanedSlugs(
    research: ContentMap["research"],
    projects: ContentMap["projects"],
): string[] {
    const slugs = new Set(projects.map((project) => project.slug));

    return research.flatMap((source) =>
        "project" in source && !slugs.has(source.project) ? [source.project] : [],
    );
}

function quoted(slugs: string[]): string {
    return slugs.map((slug) => `"${slug}"`).join(", ");
}

async function assertReferencesHold<K extends ContentKey>(
    key: K,
    data: ContentMap[K],
): Promise<void> {
    if (key === "stack") {
        const unknown = (data as ContentMap["stack"])
            .map((item) => item.iconSlug)
            .filter((slug) => !findIcon(slug));

        if (unknown.length > 0) {
            throw new Error(`Refusing the write: simple-icons has no icon ${quoted(unknown)}.`);
        }
    }

    if (key === "projects") {
        const orphaned = orphanedSlugs(
            await getContentForWrite("research"),
            data as ContentMap["projects"],
        );

        if (orphaned.length > 0) {
            throw new Error(
                `Refusing the write: research ${
                    orphaned.length === 1 ? "entry still references" : "entries still reference"
                } ${quoted(orphaned)}. Edit the research entry first, or keep the slug.`,
            );
        }
    }

    if (key === "research") {
        const orphaned = orphanedSlugs(
            data as ContentMap["research"],
            await getContentForWrite("projects"),
        );

        if (orphaned.length > 0) {
            throw new Error(
                `Refusing the write: no project has the slug ${quoted(orphaned)}. ` +
                `Add the project first, or fix the slug.`,
            );
        }
    }
}

export async function setContent<K extends ContentKey>(
    key: K,
    data: unknown,
): Promise<void> {
    await requireSession();

    const validated = validateContent(key, data);
    await assertReferencesHold(key, validated);

    await db()`
        insert into content (key, data)
        values (${key}, ${JSON.stringify(validated)}::jsonb)
        on conflict (key) do update set data = excluded.data
    `;

    updateTag(CONTENT_TAG);
}