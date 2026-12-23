"use client";

import { useEffect, useEffectEvent } from "react";

export function useEscape(onEscape: () => void, active = true): void {
    const handle = useEffectEvent(onEscape);

    useEffect(() => {
        if (!active) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") handle();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [active]);
}
