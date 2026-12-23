import type { FocusEvent, MouseEvent } from "react";

import { color, line } from "@/lib/theme";

type InlineStyle = Partial<
    Record<
        | "color"
        | "backgroundColor"
        | "borderColor"
        | "boxShadow"
        | "opacity"
        | "transform",
        string
    >
>;

type StyleEvent<T extends HTMLElement> = MouseEvent<T> | FocusEvent<T>;

export function applyStyle<T extends HTMLElement = HTMLElement>(
    styles: InlineStyle,
    selector?: string,
) {
    return (event: StyleEvent<T>) => {
        const target = selector
            ? event.currentTarget.querySelector<HTMLElement>(selector)
            : event.currentTarget;

        if (target) Object.assign(target.style, styles);
    };
}

export function hoverSwap<T extends HTMLElement = HTMLElement>(
    on: InlineStyle,
    off: InlineStyle,
) {
    return {
        onMouseEnter: applyStyle<T>(on),
        onMouseLeave: applyStyle<T>(off),
    };
}

export function hoverSwapChild<T extends HTMLElement = HTMLElement>(
    selector: string,
    on: InlineStyle,
    off: InlineStyle,
) {
    return {
        onMouseEnter: applyStyle<T>(on, selector),
        onMouseLeave: applyStyle<T>(off, selector),
    };
}

export const accentText = hoverSwap(
    { color: color.pinkText },
    { color: color.inkSecondary },
);

export const accentPill = hoverSwap(
    { borderColor: color.pinkText, color: color.pinkText },
    { borderColor: line.pill, color: color.ink },
);