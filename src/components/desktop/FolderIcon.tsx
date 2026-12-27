"use client";

import { motion } from "framer-motion";

import FolderGlyph from "@/components/glyphs/FolderGlyph";
import HoverLabel from "@/components/desktop/HoverLabel";
import { useCanvasIcon } from "@/components/desktop/useCanvasIcon";
import type { Position } from "@/lib/content/schemas";
import { ICON_HOVER, ICON_SIZE } from "@/lib/desktop-layout";
import { buttonReset, speed, transition } from "@/lib/theme";

export type FolderVariant = "desktop" | "mobile";

const variants = {
    desktop: { width: ICON_SIZE.folder.width, label: "label", tapScale: undefined },
    mobile: { width: 64, label: "caption", tapScale: 0.95 },
} as const;

export default function FolderIcon({
    label,
    slug,
    onClick,
    variant,
    position,
}: {
    label: string;
    slug: string;
    onClick: (slug: string, rect: DOMRect) => void;
    variant: FolderVariant;
    position?: Position;
}) {
    const { width, label: labelSize, tapScale } = variants[variant];
    const icon = useCanvasIcon(position);
    const hovered = icon.hovered;

    return (
        <button
            data-folder={slug}
            className={icon.className}
            onClick={(event) => onClick(slug, event.currentTarget.getBoundingClientRect())}
            {...icon.hover}
            style={{
                ...icon.style,
                gap: "6px",
                ...buttonReset,
                textAlign: "center",
                cursor: "pointer",
            }}
        >
            {tapScale ? (
                <motion.div
                    animate={{ scale: hovered ? ICON_HOVER.icon : 1 }}
                    whileTap={{ scale: tapScale }}
                    transition={{ duration: speed.hover, ease: "easeOut" }}
                >
                    <FolderGlyph width={width} hovered={hovered} />
                </motion.div>
            ) : (
                <div style={{ transform: `scale(${hovered ? ICON_HOVER.icon : 1})`, transition: transition("transform") }}>
                    <FolderGlyph width={width} hovered={hovered} />
                </div>
            )}

            <HoverLabel active={hovered} size={labelSize}>{label}</HoverLabel>
        </button>
    );
}
