"use client";

import { useState } from "react";
import { motion } from "framer-motion";

import FolderGlyph from "@/components/glyphs/FolderGlyph";
import { useEntrance } from "@/components/HomeEntrance";
import { iconDelay } from "@/lib/entrance";
import { color, font, size } from "@/lib/theme";
import type { Position } from "@/lib/content/schemas";
import { ICON_SIZE } from "@/lib/desktop-layout";
import { buttonReset } from "@/lib/styles";

export type FolderVariant = "desktop" | "mobile";

/*
 * The desktop canvas places folders by hand and draws them large; the mobile
 * grid lays them out in flow at a smaller size and adds tap feedback, since
 * there is no hover on touch.
 */
const variants: Record<
    FolderVariant,
    {
        width: number;
        labelSize: string;
        tapScale?: number;
        zIndex?: number;
    }
> = {
    desktop: {
        width: ICON_SIZE.folder.width,
        labelSize: size.label,
        zIndex: 6,
    },
    mobile: {
        width: 64,
        labelSize: size.caption,
        tapScale: 0.95,
    },
};

interface FolderIconProps {
    label: string;
    slug: string;
    /* Omitted in /studio/desktop, which draws the folder without hover or click. */
    onClick?: (slug: string, rect: DOMRect) => void;
    variant: FolderVariant;
    /*
     * Absolute placement on the desktop canvas. The mobile grid omits this
     * and lets the folder sit in normal flow.
     */
    position?: Position;
}

export default function FolderIcon({
    label,
    slug,
    onClick,
    variant,
    position,
}: FolderIconProps) {
    const [hovered, setHovered] = useState(false);

    const { width, labelSize, tapScale, zIndex } =
        variants[variant];
    const enter = useEntrance(position ? iconDelay(position) : null);

    const Tag = onClick ? "button" : "div";

    return (
        <Tag
            className={enter.className}
            onClick={onClick && ((event) => {
                const rect =
                    event.currentTarget.getBoundingClientRect();

                onClick(slug, rect);
            })}
            /*
             * Pointer events rather than mouse events so a stylus or touch
             * drag reports the same hover state as a mouse.
             */
            onPointerEnter={onClick && (() => setHovered(true))}
            onPointerLeave={onClick && (() => setHovered(false))}
            style={{
                position: position ? "absolute" : undefined,
                top: position?.top,
                left: position?.left,
                zIndex,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "6px",
                ...buttonReset,
                textAlign: "center",
                cursor: onClick ? "pointer" : "default",
                ...enter.style,
            }}
        >
            <motion.div
                animate={{ scale: hovered ? 1.06 : 1 }}
                whileTap={tapScale ? { scale: tapScale } : undefined}
                transition={{ duration: 0.2, ease: "easeOut" }}
            >
                <FolderGlyph
                    width={width}
                    hovered={hovered}
                />
            </motion.div>

            <span
                style={{
                    color: hovered ? color.ink : color.inkSecondary,
                    fontFamily: font.body,
                    fontSize: labelSize,
                    whiteSpace: "nowrap",
                    transition: "color 0.2s ease",
                }}
            >
                {label}
            </span>
        </Tag>
    );
}
