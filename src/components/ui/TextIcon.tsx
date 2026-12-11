import type { LucideIcon } from "lucide-react";

// A Lucide icon sized and aligned to the text around it, such as the arrow on a link.
export default function TextIcon({
    icon: Icon,
    side,
}: {
    icon: LucideIcon;
    side?: "before" | "after";
}) {
    return (
        <Icon
            aria-hidden="true"
            size="1em"
            strokeWidth={1.5}
            style={{
                // Tailwind's preflight makes every svg a block, which drops the icon onto its own line.
                display: "inline-block",
                verticalAlign: "-0.125em",
                flexShrink: 0,
                marginLeft: side === "after" ? "0.3em" : undefined,
                marginRight: side === "before" ? "0.3em" : undefined,
            }}
        />
    );
}
