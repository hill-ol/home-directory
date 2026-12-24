import type { ReactNode } from "react";

import { color, hairline, line, radius, text } from "@/lib/theme";

interface PillProps {
    padding?: string;
    children: ReactNode;
}

export default function Pill({
    padding = "2px 10px",
    children,
}: PillProps) {
    return (
        <span
            style={{
                padding,
                color: color.inkSecondary,
                // No fill: a tint drags the label toward the 4.5:1 floor and makes axe flake.
                border: hairline(line.tile),
                borderRadius: radius.pill,
                ...text.label,
                whiteSpace: "nowrap",
            }}
        >
            {children}
        </span>
    );
}
