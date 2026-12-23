import { useState, useTransition } from "react";
import type { SaveResult } from "@/lib/content/save-result";

export type SaveState = ReturnType<typeof useSave>;

export function useSave() {
    const [error, setError] = useState<string | null>(null);
    const [justSaved, setJustSaved] = useState(false);
    const [pending, startTransition] = useTransition();

    function clear() {
        setError(null);
        setJustSaved(false);
    }

    function save<R extends SaveResult<object>>(action: () => Promise<R>, then?: (result: R) => void) {
        clear();
        startTransition(async () => {
            try {
                const result = await action();
                if (result.ok) setJustSaved(true);
                else setError(result.error);
                then?.(result);
            } catch {
                setError("Could not reach the server. Try again.");
            }
        });
    }

    return { error, justSaved, pending, save, clear };
}
