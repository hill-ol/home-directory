"use client";

import { useState } from "react";

import HoverLabel from "@/components/HoverLabel";
import IconTile from "@/components/IconTile";
import StackGlyph from "@/components/glyphs/StackGlyph";
import { type SiteContent, useContent } from "@/components/ContentProvider";
import { useEntrance } from "@/components/HomeEntrance";
import type { Position } from "@/lib/content/schemas";
import { iconDelay } from "@/lib/entrance";
import { ICON_SIZE } from "@/lib/desktop-layout";

function OrbitIcon({
    path,
    hex,
    label,
    at,
    hovered,
    onHover,
}: Pick<SiteContent["stack"][number], "path" | "hex" | "label"> & {
    at: Position;
    hovered: boolean;
    onHover: (label: string | null) => void;
}) {
    const enter = useEntrance(iconDelay(at));

    return (
        <div
            className={enter.className}
            onPointerEnter={() => onHover(label)}
            onPointerLeave={() => onHover(null)}
            style={{
                position: "absolute",
                top: at.top,
                left: at.left,
                zIndex: 5,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "5px",
                padding: "10px",
                margin: "-10px",
                cursor: "default",
                ...enter.style,
            }}
        >
            {/*
             * Only the tile scales, not the label. The org tiles
             * on this same canvas scale the whole group instead.
             */}
            <div
                style={{
                    transform: hovered
                        ? "scale(1.1)"
                        : "scale(1)",
                    transition: "transform 0.25s ease",
                }}
            >
                <IconTile active={hovered}>
                    <StackGlyph
                        path={path}
                        hex={hex}
                        size={ICON_SIZE.mark}
                        active={hovered}
                    />
                </IconTile>
            </div>

            <HoverLabel active={hovered}>
                {label}
            </HoverLabel>
        </div>
    );
}

// `positions` (by label) overrides the stored ones, for /studio/desktop.
export default function StackOrbit({ positions }: { positions?: Record<string, Position> }) {
    const { stack } = useContent();
    const [hovered, setHovered] = useState<string | null>(null);

    return (
        <>
            {stack.map(({ path, hex, label, desktop }) => (
                <OrbitIcon
                    key={label}
                    path={path}
                    hex={hex}
                    label={label}
                    at={positions?.[label] ?? desktop}
                    hovered={hovered === label}
                    onHover={setHovered}
                />
            ))}
        </>
    );
}
