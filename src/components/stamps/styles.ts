import type { CSSProperties } from "react";

export const stampShadow = {
    rest: "drop-shadow(0 2px 4px rgba(28,25,23,0.08))",
    lifted: "drop-shadow(0 6px 16px rgba(28,25,23,0.18))",
} as const;

export const hideBackface = {
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
} as const satisfies CSSProperties;