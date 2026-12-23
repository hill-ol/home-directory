import type { CSSProperties, ReactNode } from "react";
import { color, text } from "@/lib/theme";

interface SectionLabelProps {
    style?: CSSProperties;
    children: ReactNode;
}

/**
 * The small muted label that names an in-page section or a metadata field.
 */
export default function SectionLabel({
    style,
    children,
}: SectionLabelProps) {
    return (
        <div
            style={{
                color: color.inkSecondary,
                ...text.label,
                ...style,
            }}
        >
            {children}
        </div>
    );
}
