import type { CSSProperties } from "react";

export const buttonReset = {
    padding: 0,
    border: "none",
    background: "none",
    cursor: "pointer",
    font: "inherit",
    textAlign: "left",
} as const satisfies CSSProperties;
