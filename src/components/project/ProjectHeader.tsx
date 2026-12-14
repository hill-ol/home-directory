import type { ReactNode } from "react";

import { projectVariants, type ProjectVariant } from "./variants";
import { color, font, text } from "@/lib/theme";

interface ProjectHeaderProps {
    filename: string;
    title: string;
    variant: ProjectVariant;
    /** Supplied by the overlay so its dialog can point aria-labelledby here. */
    titleId?: string;
    /** Slot for the overlay's close button, positioned against the header. */
    children?: ReactNode;
}

export default function ProjectHeader({
    filename,
    title,
    variant,
    titleId,
    children,
}: ProjectHeaderProps) {
    const { headerPadding, headerRadius, titleSize } =
        projectVariants[variant];

    return (
        <div
            style={{
                position: "relative",
                padding: headerPadding,
                backgroundColor: color.pink,
                borderRadius: headerRadius,
            }}
        >
            {children}

            <div
                style={{
                    marginBottom: "8px",
                    color: color.pinkText,
                    fontFamily: font.body,
                    fontSize: "14px",
                }}
            >
                {filename}
            </div>

            <h1
                id={titleId}
                style={{
                    ...text.heading,
                    margin: 0,
                    color: color.ink,
                    fontSize: titleSize,
                    lineHeight: 1.1,
                }}
            >
                {title}
            </h1>
        </div>
    );
}