import type { ReactNode } from "react";
import { alpha, color, hairline, line, radius, transition } from "@/lib/theme";
import { ICON_SIZE } from "@/lib/desktop-layout";

interface IconTileProps {
    active?: boolean;
    accent?: string;
    children: ReactNode;
}

export default function IconTile({
    active = false,
    accent,
    children,
}: IconTileProps) {
    const tinted = active && accent !== undefined;

    return (
        <div
            style={{
                position: "relative",
                width: `${ICON_SIZE.tile}px`,
                height: `${ICON_SIZE.tile}px`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                backgroundColor: color.white,
                border: hairline(tinted ? alpha(accent, 0.25) : line.tile),
                borderRadius: radius.panel,
                boxShadow: tinted ? `0 2px 12px ${alpha(accent, 0.19)}` : "none",
                transition: transition("border-color"),
            }}
        >
            {children}
        </div>
    );
}
