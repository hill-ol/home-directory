"use client";

import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import type { CSSProperties, KeyboardEventHandler, MouseEventHandler } from "react";

import { hoverSwap, hoverSwapChild } from "@/lib/hover";
import { color, hairline, line, onAccent, radius, surface, transition } from "@/lib/theme";

const SIZE = { sm: 28, md: 32 } as const;

const TONE = {
    panel: surface.panel,
    accent: onAccent.scrim,
} as const;

const accentHover = hoverSwap<HTMLButtonElement>(
    { backgroundColor: onAccent.scrimHover },
    { backgroundColor: onAccent.scrim },
);

const ICON_MOTION = {
    spin: hoverSwapChild<HTMLButtonElement>("svg", { transform: "rotate(90deg)" }, { transform: "rotate(0deg)" }),
    spread: hoverSwapChild<HTMLButtonElement>("svg", { transform: "scale(1.15)" }, { transform: "scale(1)" }),
} as const;

export default function IconButton({
                                       icon: Icon,
                                       label,
                                       onClick,
                                       onKeyDown,
                                       size = "md",
                                       tone = "panel",
                                       outlined = false,
                                       iconHover,
                                       iconSize = 16,
                                       style,
                                   }: {
    icon: PhosphorIcon;
    label: string;
    onClick: MouseEventHandler<HTMLButtonElement>;
    onKeyDown?: KeyboardEventHandler<HTMLButtonElement>;
    size?: keyof typeof SIZE;
    tone?: keyof typeof TONE;
    outlined?: boolean;
    iconHover?: keyof typeof ICON_MOTION;
    iconSize?: number;
    style?: CSSProperties;
}) {
    const hovers = [tone === "accent" ? accentHover : null, iconHover ? ICON_MOTION[iconHover] : null].filter(
        (hover) => hover !== null,
    );

    return (
        <button
            type="button"
            aria-label={label}
            onClick={onClick}
            onKeyDown={onKeyDown}
            onMouseEnter={(event) => hovers.forEach((hover) => hover.onMouseEnter(event))}
            onMouseLeave={(event) => hovers.forEach((hover) => hover.onMouseLeave(event))}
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
                borderRadius: radius.round,
                transition: transition("background-color"),
                ...style,
            }}
        >
            <Icon
                aria-hidden="true"
                size={iconSize}
                weight="light"
                style={iconHover ? { transition: transition("transform", "settle") } : undefined}
            />
        </button>
    );
}