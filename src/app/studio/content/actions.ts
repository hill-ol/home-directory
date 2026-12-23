"use server";

import { getContentForWrite } from "@/lib/content";
import { setContent } from "@/lib/content/write";
import { describeSaveError, saveIssues, type SaveIssue } from "@/lib/content/save-result";
import { isContentKey } from "@/lib/content/schemas";

/*
 * Saves one whole content row from the JSON editor.
 *
 * Every argument comes from the browser, so none of it is trusted: the key is
 * checked against the schema map, the text is parsed here, and setContent does
 * the rest (owner, shape, cross-row rules, write, cache refresh).
 *
 * `base` is the JSON the editor was opened with. A row is one jsonb document,
 * so a save replaces all of it; if the row changed since the editor loaded,
 * saving would silently undo that change. Comparing against `base` refuses the
 * save instead. Both strings come from jsonb, which normalises key order, so
 * comparing them as text is exact.
 *
 * A successful save hands back the row as now stored, which is the editor's
 * next `base`. Rebuilding it from the typed text would not match: jsonb
 * reorders keys, so the next save would be refused as a conflict.
 */
export type ContentSaveResult =
    | { ok: true; base: string }
    | { ok: false; error: string; issues?: SaveIssue[] };

export async function saveContent(
    key: string,
    text: string,
    base: string,
): Promise<ContentSaveResult> {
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

    try {
        const current = JSON.stringify(await getContentForWrite(key));

        if (current !== base) {
            return {
                ok: false,
                error: `${key} changed since you opened it. Copy your edits, reload, and apply them again.`,
            };
        }

        await setContent(key, data);
        return { ok: true, base: JSON.stringify(await getContentForWrite(key)) };
    } catch (error) {
        return { ok: false, error: describeSaveError(error), issues: saveIssues(error) };
    }
}
