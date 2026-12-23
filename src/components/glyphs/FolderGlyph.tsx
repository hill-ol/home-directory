import type { ReactNode } from "react";
import { color, transition } from "@/lib/theme";

const FOLDER_PATH =
    "M6,78 Q2,78 2,74 L2,8 Q2,2 8,2 L34,2 Q40,2 42,6 L44,12 Q46,16 50,16 L90,16 Q94,16 94,20 L94,74 Q94,78 90,78 Z";

export const FOLDER_FILL = {
    tab: color.pinkDark,
    tabHover: color.pinkDeep,
    body: color.pink,
    bodyHover: color.pinkLight,
} as const;

export default function FolderGlyph({
    width,
    hovered,
    children,
}: {
    width: number;
    hovered?: boolean;
    children?: ReactNode;
}) {
    const fillTransition =
        hovered === undefined ? undefined : { transition: transition("fill") };

    return (
        <svg
            aria-hidden="true"
            width={width}
            height={Math.round((width * 78) / 96)}
            viewBox="0 0 96 78"
            fill="none"
        >
            <path
                d={FOLDER_PATH}
                fill={hovered ? FOLDER_FILL.tabHover : FOLDER_FILL.tab}
                style={fillTransition}
            />
            <rect
                x="2"
                y="18"
                width="92"
                height="58"
                rx="6"
                fill={hovered ? FOLDER_FILL.bodyHover : FOLDER_FILL.body}
                style={fillTransition}
            />
            {children}
        </svg>
    );
}