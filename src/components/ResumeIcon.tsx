"use client";

import { useState } from "react";

import PdfGlyph from "@/components/glyphs/PdfGlyph";
import { useContent } from "@/components/ContentProvider";
import { useEntrance } from "@/components/HomeEntrance";
import { iconDelay } from "@/lib/entrance";
import { ICON_SIZE, RESUME_DEFAULT } from "@/lib/desktop-layout";
import type { Position } from "@/lib/content/schemas";
import { color, text } from "@/lib/theme";

export default function ResumeIcon({
    variant = "desktop",
    at,
}: {
    variant?: "desktop" | "mobile";
    at?: Position;
}) {
    const { contact } = useContent();
    const [hovered, setHovered] = useState(false);
    const desktop = variant === "desktop";
    const position = at ?? contact.resume.desktop ?? RESUME_DEFAULT;
    const enter = useEntrance(desktop ? iconDelay(position) : null);

    return (
        <a
            className={enter.className}
            href={contact.resume.href}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                ...(desktop
                    ? { position: "absolute", top: position.top, left: position.left, zIndex: 6 }
                    : {}),
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "6px",
                textDecoration: "none",
                cursor: "pointer",
                transform: desktop && hovered ? "scale(1.06)" : "scale(1)",
                transition: "transform 0.2s ease",
                ...enter.style,
            }}
        >
            <PdfGlyph width={ICON_SIZE.pdf.width} />

            <span
                style={{
                    ...(desktop ? text.label : text.caption),
                    color: hovered ? color.ink : color.inkSecondary,
                    transition: "color 0.2s ease",
                    whiteSpace: "nowrap",
                }}
            >
                {contact.resume.display}
            </span>
        </a>
    );
}
