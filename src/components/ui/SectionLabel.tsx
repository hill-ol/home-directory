import type { CSSProperties, ReactNode } from "react";
import { color, text } from "@/lib/theme";

export default function SectionLabel({
    as: Tag = "div",
    style,
    children,
}: {
    as?: "div" | "dt";
    style?: CSSProperties;
    children: ReactNode;
}) {
    return <Tag style={{ ...text.label, color: color.inkSecondary, ...style }}>{children}</Tag>;
}
