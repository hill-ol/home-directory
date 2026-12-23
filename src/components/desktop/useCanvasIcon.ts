import { useState, type CSSProperties } from "react";
import { useEntrance } from "@/components/desktop/HomeEntrance";
import type { Position } from "@/lib/content/schemas";
import { ICON_Z } from "@/lib/desktop-layout";
import { iconDelay } from "@/lib/entrance";

export function useCanvasIcon(position: Position | undefined, z: number = ICON_Z.icon) {
    const [hovered, setHovered] = useState(false);
    const enter = useEntrance(position ? iconDelay(position) : null);

    const style: CSSProperties = {
        ...(position && { position: "absolute", top: position.top, left: position.left, zIndex: z }),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        ...enter.style,
    };

    return {
        hovered,
        hover: { onPointerEnter: () => setHovered(true), onPointerLeave: () => setHovered(false) },
        className: enter.className,
        style,
    };
}
