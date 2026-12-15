import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { seed, type ContentKey, type ContentMap } from "@/lib/content-seed";

export type {
    Bio,
    ContentKey,
    ContentMap,
    StoredStackItem,
} from "@/lib/content-seed";

/*
 * Every write through setContent() calls updateTag(CONTENT_TAG), which is
 * what lets the public pages stay statically rendered and still show an edit
 * immediately. On Vercel the cache survives deploys, so without it a save
 * would never appear.
 */
export const CONTENT_TAG = "content";

/*
 * A backstop, not the refresh path. A change that bypasses setContent, such
 * as SQL in the Neon console, never calls updateTag, so it would stay hidden
 * indefinitely. With this it shows within a day. Statically rendered pages
 * inherit the same period, so they regenerate at most once a day too.
 */
const BACKSTOP_SECONDS = 60 * 60 * 24;

async function fetchAll(): Promise<ContentMap> {
    const rows = await db()`select key, data from content`;
    const stored = Object.fromEntries(
        rows.map((row) => [row.key as string, row.data]),
    );

    /*
     * Merged key by key rather than returned wholesale, so a key that has
     * not been seeded yet falls back on its own instead of taking the
     * whole site back to the committed copy.
     */
    return Object.fromEntries(
        Object.keys(seed).map((key) => [
            key,
            stored[key] ?? seed[key as ContentKey],
        ]),
    ) as ContentMap;
}

const cached = unstable_cache(fetchAll, ["site-content"], {
    tags: [CONTENT_TAG],
    revalidate: BACKSTOP_SECONDS,
});

// Fallback outside the cache, so a failed query is never stored.
export async function getAllContent(): Promise<ContentMap> {
    try {
        return await cached();
    } catch (error) {
        console.error("Falling back to seeded content:", error);
        return seed;
    }
}

export async function getContent<K extends ContentKey>(
    key: K,
): Promise<ContentMap[K]> {
    return (await getAllContent())[key];
}

// For read-modify-write: uncached, and throws rather than writing the seed back over the database.
export async function getContentForWrite<K extends ContentKey>(
    key: K,
): Promise<ContentMap[K]> {
    return (await fetchAll())[key];
}
