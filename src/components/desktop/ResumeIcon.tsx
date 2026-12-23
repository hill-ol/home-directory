"use client";

import PdfGlyph from "@/components/glyphs/PdfGlyph";
import HoverLabel from "@/components/desktop/HoverLabel";
import { useCanvasIcon } from "@/components/desktop/useCanvasIcon";
import { useContent } from "@/components/providers/ContentProvider";
import { ICON_HOVER, ICON_SIZE, RESUME_DEFAULT } from "@/lib/desktop-layout";
import type { Position } from "@/lib/content/schemas";
import { transition } from "@/lib/theme";

export default function ResumeIcon({
    variant = "desktop",
    at,
}: {
    variant?: "desktop" | "mobile";
    at?: Position;
}) {
    const { contact } = useContent();
    const desktop = variant === "desktop";
    const icon = useCanvasIcon(desktop ? (at ?? contact.resume.desktop ?? RESUME_DEFAULT) : undefined);

    return (
        <a
            className={icon.className}
            href={contact.resume.href}
            target="_blank"
            rel="noopener noreferrer"
            {...icon.hover}
            style={{
                ...icon.style,
                gap: "6px",
                textDecoration: "none",
                cursor: "pointer",
                transform: desktop && icon.hovered ? `scale(${ICON_HOVER.icon})` : "scale(1)",
                transition: transition("transform"),
            }}
        >
            <PdfGlyph width={ICON_SIZE.pdf.width} />

            <HoverLabel active={icon.hovered} size={desktop ? "label" : "caption"}>
                {contact.resume.display}
            </HoverLabel>
        </a>
    );
}
