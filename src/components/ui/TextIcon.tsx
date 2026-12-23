import type { Icon as PhosphorIcon } from "@phosphor-icons/react";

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
                display: "inline-block",
                verticalAlign: "-0.125em",
                flexShrink: 0,
                marginLeft: side === "after" ? "0.3em" : undefined,
                marginRight: side === "before" ? "0.3em" : undefined,
            }}
        />
    );
}