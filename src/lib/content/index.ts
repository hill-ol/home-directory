import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { seed } from "@/lib/content/seed";
import { validateContent, type ContentKey, type ContentMap } from "@/lib/content/schemas";

export const CONTENT_TAG = "content";

const BACKSTOP_SECONDS = 60 * 60 * 24;

function readRow<K extends ContentKey>(key: K, data: unknown): ContentMap[K] {
    if (data === undefined) return seed[key];

    try {
        return validateContent(key, data);
    } catch (error) {
        console.error(`Stored "${key}" does not match its schema, using the seed:`, error);
        return seed[key];
    }
}

async function fetchAll(): Promise<ContentMap> {
    const rows = await db()`select key, data from content`;
    const stored = Object.fromEntries(
        rows.map((row) => [row.key as string, row.data]),
    );

    return Object.fromEntries(
        (Object.keys(seed) as ContentKey[]).map((key) => [key, readRow(key, stored[key])]),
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

export async function getContentForWrite<K extends ContentKey>(
    key: K,
): Promise<ContentMap[K]> {
    const [row] = await db()`select data from content where key = ${key}`;
    return (row?.data ?? seed[key]) as ContentMap[K];
}