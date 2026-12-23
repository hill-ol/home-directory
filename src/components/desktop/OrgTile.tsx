"use client";

import Image from "next/image";

import HoverLabel from "@/components/desktop/HoverLabel";
import IconTile from "@/components/desktop/IconTile";
import { useCanvasIcon } from "@/components/desktop/useCanvasIcon";
import type { Position } from "@/lib/content/schemas";
import { ICON_HOVER } from "@/lib/desktop-layout";
import { transition } from "@/lib/theme";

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
    const desktop = variant === "desktop";
    const icon = useCanvasIcon(desktop ? position : undefined);
    const hovered = desktop && icon.hovered;

    return (
        <div
            className={icon.className}
            {...(desktop && icon.hover)}
            style={{
                ...icon.style,
                ...(desktop && {
                    padding: "10px",
                    margin: "-10px",
                    cursor: "default",
                    transform: hovered ? `scale(${ICON_HOVER.tile})` : "scale(1)",
                    transition: transition("transform"),
                }),
                gap: desktop ? "5px" : "4px",
            }}
        >
            <IconTile active={hovered}>
                {desktop ? (
                    <Image src={src} alt="" width={32} height={32} style={{ objectFit: "contain" }} />
                ) : (
                    <Image src={src} alt="" fill sizes="44px" style={{ objectFit: "contain" }} />
                )}
            </IconTile>

            <HoverLabel active={hovered} wrap={!desktop}>{label}</HoverLabel>
        </div>
    );
}
