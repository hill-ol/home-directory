import type { CSSProperties, ReactNode } from "react";
import { color, text } from "@/lib/theme";

export default function HoverLabel({
    active = false,
    wrap = false,
    size = "caption",
    style,
    children,
}: {
    active?: boolean;
    wrap?: boolean;
    size?: "caption" | "label";
    style?: CSSProperties;
    children: ReactNode;
}) {
    return (
        <span
            style={{
                color: active ? color.ink : color.inkSecondary,
                ...text[size],
                lineHeight: wrap ? 1.3 : undefined,
                textAlign: wrap ? "center" : undefined,
                whiteSpace: wrap ? undefined : "nowrap",
                transition: "color 0.2s ease",
                ...style,
            }}
        >
            {children}
        </span>
    );
}
