"use client";

import HoverLabel from "@/components/desktop/HoverLabel";
import IconTile from "@/components/desktop/IconTile";
import StackGlyph from "@/components/glyphs/StackGlyph";
import { useCanvasIcon } from "@/components/desktop/useCanvasIcon";
import { type SiteContent, useContent } from "@/components/providers/ContentProvider";
import type { Position } from "@/lib/content/schemas";
import { ICON_HOVER, ICON_SIZE, ICON_Z } from "@/lib/desktop-layout";
import { transition } from "@/lib/theme";

function OrbitIcon({
    path,
    hex,
    label,
    at,
}: Pick<SiteContent["stack"][number], "path" | "hex" | "label"> & { at: Position }) {
    const icon = useCanvasIcon(at, ICON_Z.stack);

    return (
        <div
            className={icon.className}
            {...icon.hover}
            style={{ ...icon.style, gap: "5px", padding: "10px", margin: "-10px", cursor: "default" }}
        >
            {/* Only the tile scales here. The org tiles scale the whole group. */}
            <div
                style={{
                    transform: icon.hovered ? `scale(${ICON_HOVER.tile})` : "scale(1)",
                    transition: transition("transform"),
                }}
            >
                <IconTile active={icon.hovered}>
                    <StackGlyph path={path} hex={hex} size={ICON_SIZE.mark} active={icon.hovered} />
                </IconTile>
            </div>

            <HoverLabel active={icon.hovered}>{label}</HoverLabel>
        </div>
    );
}

// `positions` (by label) overrides the stored ones, for /studio/desktop.
export default function StackOrbit({ positions }: { positions?: Record<string, Position> }) {
    const { stack } = useContent();

    return (
        <>
            {stack.map(({ path, hex, label, desktop }) => (
                <OrbitIcon key={label} path={path} hex={hex} label={label} at={positions?.[label] ?? desktop} />
            ))}
        </>
    );
}
