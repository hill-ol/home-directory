import "server-only";
import { updateTag } from "next/cache";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth/server";
import {
    CONTENT_TAG,
    getContentForWrite,
    type ContentKey,
    type ContentMap,
} from "@/lib/content";
import { validateContent } from "@/lib/schemas";

function orphanedSlugs(
    research: ContentMap["research"],
    projects: ContentMap["projects"],
): string[] {
    const slugs = new Set(projects.map((project) => project.slug));

    return research
        .filter((source) => "project" in source && !slugs.has(source.project))
        .map((source) => ("project" in source ? source.project : ""));
}

function quoted(slugs: string[]): string {
    return slugs.map((slug) => `"${slug}"`).join(", ");
}

/*
 * Rules that span two rows, so a schema cannot express them.
 *
 * A research entry that names a project resolves against it at render time,
 * and a slug that matches nothing takes /research down. The rule is checked
 * from both sides: a projects write may not remove a slug research still
 * names, and a research write may not name a slug that does not exist. Each
 * side reads the other row uncached, so the check runs against what is stored.
 */
export async function assertReferencesHold<K extends ContentKey>(
    key: K,
    data: ContentMap[K],
): Promise<void> {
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

/*
 * The only way content is written.
 *
 * requireSession() first, always: there is no row-level security behind this,
 * so this call is the authorization boundary. Then the shape, then the rules
 * that span rows, then the write, then updateTag.
 *
 * `data` is deliberately `unknown`. It arrives from a form, so the type it
 * claims to have is not evidence of anything; validateContent is what turns
 * it into ContentMap[K].
 *
 * updateTag rather than revalidateTag because it gives read-your-own-writes:
 * the save returns with the new value already visible, not eventually. It is
 * only valid inside a Server Action, so the editor must save through one
 * rather than through a route handler.
 */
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
