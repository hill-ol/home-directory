import type { Icon as PhosphorIcon } from "@phosphor-icons/react";

// A Phosphor icon sized and aligned to the text around it, such as the arrow on a link.
export default function TextIcon({
    icon: Icon,
    side,
}: {
    icon: PhosphorIcon;
    side?: "before" | "after";
}) {
    return (
        <Icon
            aria-hidden="true"
            size="1em"
            weight="light"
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
