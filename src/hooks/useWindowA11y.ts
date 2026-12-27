"use client";

import type { RefObject } from "react";
import { useEffect, useEffectEvent, useRef } from "react";

const FOCUSABLE = "a[href], button:not([disabled])";

interface WindowOptions {
    openKey: string | null;
    onClose: () => void;
    windowRef: RefObject<HTMLElement | null>;
}

export function useWindowA11y({ openKey, onClose, windowRef }: WindowOptions): void {
    const returnFocus = useRef<HTMLElement | null>(null);

    useEffect(() => {
        const active = document.activeElement;
        const inWindow = active instanceof Node && Boolean(windowRef.current?.contains(active));

        if (openKey) {
            if (active instanceof HTMLElement && active !== document.body && !inWindow) {
                returnFocus.current = active;
            }
            return;
        }

        const target = returnFocus.current;
        returnFocus.current = null;
        if (target && (active === document.body || inWindow)) {
            target.focus({ preventScroll: true });
        }
    }, [openKey, windowRef]);

    const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
        if (event.key !== "Escape") return;

        const active = document.activeElement;
        const owned =
            active === document.body ||
            active === returnFocus.current ||
            (active instanceof Node && Boolean(windowRef.current?.contains(active)));
        if (!owned) return;

        event.preventDefault();
        onClose();
    });

    useEffect(() => {
        if (!openKey) return;
        const onKey = (event: KeyboardEvent) => handleKeyDown(event);
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [openKey]);
}

export function useFocusOnOpen(windowRef: RefObject<HTMLElement | null>): void {
    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            const container = windowRef.current;
            (container?.querySelector<HTMLElement>(FOCUSABLE) ?? container)?.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(frame);
    }, [windowRef]);
}
