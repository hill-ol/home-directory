"use server";

import { getContentForWrite } from "@/lib/content";
import { setContent } from "@/lib/content/write";
import { attempt, type SaveResult } from "@/lib/content/save-result";
import { isContentKey } from "@/lib/content/schemas";

export async function saveContent(
    key: string,
    text: string,
    base: string,
): Promise<SaveResult<{ base: string }>> {
    if (!isContentKey(key)) {
        return { ok: false, error: `"${key}" is not a content key.` };
    }

    let data: unknown;
    try {
        data = JSON.parse(text);
    } catch (error) {
        return {
            ok: false,
            error: `Not valid JSON: ${error instanceof Error ? error.message : "could not parse"}`,
        };
    }

    return attempt(async () => {
        const current = JSON.stringify(await getContentForWrite(key));

        if (current !== base) {
            return {
                ok: false,
                error: `${key} changed since you opened it. Copy your edits, reload, and apply them again.`,
            };
        }

        await setContent(key, data);
        // The stored row, not the typed text, is the next base: jsonb reorders keys, so the text would read as a conflict.
        return { ok: true, base: JSON.stringify(await getContentForWrite(key)) };
    });
}
