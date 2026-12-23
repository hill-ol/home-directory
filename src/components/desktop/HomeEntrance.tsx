"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    type CSSProperties,
    type ReactNode,
} from "react";

// Plays once per page load, not on client navigation back to `/`.
// Outside a provider (e.g. /studio/desktop) useEntrance returns nothing.
let played = false;

const EntranceContext = createContext(false);

export default function HomeEntrance({ children }: { children: ReactNode }) {
    const [active] = useState(() => !played);
    useEffect(() => {
        played = true;
    }, []);
    return <EntranceContext.Provider value={active}>{children}</EntranceContext.Provider>;
}

// Pass null to opt out, e.g. a mobile item whose section already animates.
export function useEntrance(delay: number | null): { className?: string; style?: CSSProperties } {
    const active = useContext(EntranceContext);
    if (!active || delay === null) return {};
    return {
        className: "home-enter",
        style: { "--enter-delay": `${delay.toFixed(2)}s` } as CSSProperties,
    };
}
