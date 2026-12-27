"use client";

import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import type { CSSProperties, KeyboardEventHandler, MouseEventHandler } from "react";

import { hoverSwap } from "@/lib/hover";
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

export default function IconButton({
                                       icon: Icon,
                                       label,
                                       onClick,
                                       onKeyDown,
                                       size = "md",
                                       tone = "panel",
                                       outlined = false,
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
    iconSize?: number;
    style?: CSSProperties;
}) {
    return (
        <button
            type="button"
            aria-label={label}
            onClick={onClick}
            onKeyDown={onKeyDown}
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
            {...(tone === "accent" && accentHover)}
        >
            <Icon aria-hidden="true" size={iconSize} weight="light" />
        </button>
    );
}