"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";

import CommandPalette from "@/components/chrome/CommandPalette";

export const PALETTE_SHORTCUTS = "Control+K Meta+K /";

type ProjectOpener = (slug: string) => void;

interface PaletteContextValue {
    openPalette: () => void;
    registerProjectOpener: (opener: ProjectOpener) => () => void;
}

const PaletteContext = createContext<PaletteContextValue | null>(null);

function isTyping(target: EventTarget | null): boolean {
    return (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.closest("input, textarea, select") !== null)
    );
}

export function CommandPaletteProvider({ children }: { children: ReactNode }) {
    const [open, setOpen] = useState(false);
    const openerRef = useRef<ProjectOpener | null>(null);

    const openPalette = useCallback(() => setOpen(true), []);
    const closePalette = useCallback(() => setOpen(false), []);

    const registerProjectOpener = useCallback((opener: ProjectOpener) => {
        openerRef.current = opener;
        return () => {
            if (openerRef.current === opener) openerRef.current = null;
        };
    }, []);

    const openProjectHere = useCallback((slug: string) => {
        const opener = openerRef.current;
        if (!opener) return false;
        opener(slug);
        return true;
    }, []);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            const modK = event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey);
            const slash =
                event.key === "/" &&
                !event.metaKey &&
                !event.ctrlKey &&
                !event.altKey &&
                !isTyping(event.target);
            if (!modK && !slash) return;
            if (document.querySelector('[aria-modal="true"]:not([data-palette])')) return;

            event.preventDefault();
            setOpen((current) => (modK ? !current : true));
        };

        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, []);

    const value = useMemo(
        () => ({ openPalette, registerProjectOpener }),
        [openPalette, registerProjectOpener],
    );

    return (
        <PaletteContext.Provider value={value}>
            {children}
            <CommandPalette open={open} onClose={closePalette} openProjectHere={openProjectHere} />
        </PaletteContext.Provider>
    );
}

export function useCommandPalette(): PaletteContextValue {
    const context = useContext(PaletteContext);
    if (!context) {
        throw new Error("useCommandPalette must be used inside CommandPaletteProvider.");
    }
    return context;
}