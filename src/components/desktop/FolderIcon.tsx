"use client";

import { motion } from "framer-motion";

import FolderGlyph from "@/components/glyphs/FolderGlyph";
import HoverLabel from "@/components/desktop/HoverLabel";
import { useCanvasIcon } from "@/components/desktop/useCanvasIcon";
import type { Position } from "@/lib/content/schemas";
import { ICON_SIZE } from "@/lib/desktop-layout";
import { buttonReset, speed } from "@/lib/theme";

export function folderOrigin(folder: Element): DOMRect {
    const paper = folder.querySelector('[data-part="paper"]');
    const flap = folder.querySelector('[data-part="flap"]');
    if (!paper || !flap) return folder.getBoundingClientRect();
    const sheet = paper.getBoundingClientRect();
    const visible = flap.getBoundingClientRect().top - sheet.top;
    return visible > 0 ? new DOMRect(sheet.left, sheet.top, sheet.width, visible) : sheet;
}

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
    active = false,
}: {
    label: string;
    slug: string;
    onClick: (slug: string, rect: DOMRect) => void;
    variant: FolderVariant;
    position?: Position;
    active?: boolean;
}) {
    const { width, label: labelSize, tapScale } = variants[variant];
    const icon = useCanvasIcon(position);
    const hovered = icon.hovered;

    return (
        <button
            data-folder={slug}
            className={icon.className}
            onClick={(event) => onClick(slug, folderOrigin(event.currentTarget))}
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
                    whileTap={{ scale: tapScale }}
                    transition={{ duration: speed.hover, ease: "easeOut" }}
                >
                    <FolderGlyph width={width} open={hovered || active} empty={active} />
                </motion.div>
            ) : (
                <FolderGlyph width={width} open={hovered || active} empty={active} />
            )}

            <HoverLabel active={hovered} size={labelSize}>{label}</HoverLabel>
        </button>
    );
}
