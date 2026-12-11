import { useEffect } from "react";

// Asks before a reload or tab close would discard unsaved edits.
export function useUnsavedWarning(dirty: boolean) {
    useEffect(() => {
        if (!dirty) return;
        const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
        window.addEventListener("beforeunload", onBeforeUnload);
        return () => window.removeEventListener("beforeunload", onBeforeUnload);
    }, [dirty]);
}
