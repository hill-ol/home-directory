import type { ReactNode } from "react";
import { color, transition } from "@/lib/theme";

const FOLDER_PATH =
    "M6,78 Q2,78 2,74 L2,8 Q2,2 8,2 L34,2 Q40,2 42,6 L44,12 Q46,16 50,16 L90,16 Q94,16 94,20 L94,74 Q94,78 90,78 Z";

const FLAP_TILT = 0.86;
const PAPER_RISE = 8;

export const FOLDER_FILL = {
    tab: color.pinkDark,
    body: color.pink,
    bodyHover: color.pinkLight,
} as const;

export default function FolderGlyph({
    width,
    open,
    empty = false,
    children,
}: {
    width: number;
    open?: boolean;
    empty?: boolean;
    children?: ReactNode;
}) {
    const interactive = open !== undefined;

    return (
        <svg
            aria-hidden="true"
            width={width}
            height={Math.round((width * 78) / 96)}
            viewBox="0 0 96 78"
            fill="none"
        >
            <path d={FOLDER_PATH} fill={FOLDER_FILL.tab} />
            {interactive && (
                <rect
                    data-part="paper"
                    x="12"
                    y="20"
                    width="72"
                    height="54"
                    rx="2"
                    fill={color.card}
                    style={{
                        visibility: empty ? "hidden" : "visible",
                        transform: `translateY(${open ? -PAPER_RISE : 0}px)`,
                        transition: transition("transform"),
                    }}
                />
            )}
            <rect
                data-part="flap"
                x="2"
                y="18"
                width="92"
                height="58"
                rx="6"
                fill={open ? FOLDER_FILL.bodyHover : FOLDER_FILL.body}
                style={
                    interactive
                        ? {
                              transformBox: "fill-box",
                              transformOrigin: "bottom",
                              transform: open ? `scaleY(${FLAP_TILT})` : "none",
                              transition: transition(["fill", "transform"]),
                          }
                        : undefined
                }
            />
            {children}
        </svg>
    );
}
