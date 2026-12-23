import type { ReactNode } from "react";
import { hairline, line, radius } from "@/lib/theme";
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
                backgroundColor: "white",
                border: hairline(tinted ? `${accent}40` : line.tile),
                borderRadius: radius.panel,
                boxShadow: tinted ? `0 2px 12px ${accent}30` : "none",
                transition: "border-color 0.2s ease",
            }}
        >
            {children}
        </div>
    );
}
