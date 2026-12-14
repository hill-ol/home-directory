import type { LucideIcon } from "lucide-react";
import type { CSSProperties, MouseEventHandler } from "react";

import { hoverSwap } from "@/lib/hover";
import { color, hairline, line, onAccent, surface } from "@/lib/theme";

const SIZE = { sm: 28, md: 32 } as const;

const TONE = {
    panel: surface.panel,
    accent: onAccent.scrim,
} as const;

const accentHover = hoverSwap<HTMLButtonElement>(
    { backgroundColor: onAccent.scrimHover },
    { backgroundColor: onAccent.scrim },
);

export default function IconButton({
    icon: Icon,
    label,
    onClick,
    size = "md",
    tone = "panel",
    outlined = false,
    iconSize = 16,
    style,
}: {
    icon: LucideIcon;
    label: string;
    onClick: MouseEventHandler<HTMLButtonElement>;
    size?: keyof typeof SIZE;
    tone?: keyof typeof TONE;
    outlined?: boolean;
    iconSize?: number;
    style?: CSSProperties;
}) {
    return (
        <button
            type="button"
            aria-label={label}
            onClick={onClick}
            style={{
                width: `${SIZE[size]}px`,
                height: `${SIZE[size]}px`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 0,
                cursor: "pointer",
                color: color.ink,
                backgroundColor: TONE[tone],
                border: outlined ? hairline(line.card) : "none",
                borderRadius: "50%",
                transition: "background-color 0.2s ease",
                ...style,
            }}
            {...(tone === "accent" && accentHover)}
        >
            <Icon aria-hidden="true" size={iconSize} strokeWidth={1.5} absoluteStrokeWidth />
        </button>
    );
}
