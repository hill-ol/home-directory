"use client";

import Image from "next/image";
import { useState } from "react";

import HoverLabel from "@/components/HoverLabel";
import IconTile from "@/components/IconTile";
import { useEntrance } from "@/components/HomeEntrance";
import { iconDelay } from "@/lib/entrance";
import type { Position } from "@/lib/desktop-layout";

export default function OrgTile({
    label,
    src,
    variant,
    position,
}: {
    label: string;
    src: string;
    variant: "desktop" | "mobile";
    position?: Position;
}) {
    const [hovered, setHovered] = useState(false);
    const desktop = variant === "desktop";
    const enter = useEntrance(desktop && position ? iconDelay(position) : null);

    return (
        <div
            className={enter.className}
            {...(desktop && {
                onPointerEnter: () => setHovered(true),
                onPointerLeave: () => setHovered(false),
            })}
            style={{
                ...(desktop && {
                    position: "absolute",
                    top: position?.top,
                    left: position?.left,
                    zIndex: 6,
                    padding: "10px",
                    margin: "-10px",
                    cursor: "default",
                    transform: hovered ? "scale(1.08)" : "scale(1)",
                    transition: "transform 0.2s ease",
                }),
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: desktop ? "5px" : "4px",
                ...enter.style,
            }}
        >
            <IconTile active={hovered}>
                {desktop ? (
                    <Image src={src} alt="" width={32} height={32} style={{ objectFit: "contain" }} />
                ) : (
                    <Image src={src} alt="" fill sizes="44px" style={{ objectFit: "contain" }} />
                )}
            </IconTile>

            {desktop ? (
                <HoverLabel active={hovered}>{label}</HoverLabel>
            ) : (
                <HoverLabel size="10px" wrap>{label}</HoverLabel>
            )}
        </div>
    );
}
