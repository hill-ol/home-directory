import type { CSSProperties, ReactNode } from "react";
import { color, font } from "@/lib/theme";

interface SectionLabelProps {
    size?: string;
    style?: CSSProperties;
    children: ReactNode;
}

/**
 * The small muted label that names an in-page section or a metadata field.
 */
export default function SectionLabel({
    size = "13px",
    style,
    children,
}: SectionLabelProps) {
    return (
        <div
            style={{
                color: color.inkSecondary,
                fontFamily: font.body,
                fontSize: size,
                ...style,
            }}
        >
            {children}
        </div>
    );
}
