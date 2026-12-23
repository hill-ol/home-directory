import type { ReactNode } from "react";

import { projectVariants, type ProjectVariant } from "./variants";
import { color, text } from "@/lib/theme";

interface ProjectHeaderProps {
    filename: string;
    title: string;
    variant: ProjectVariant;
    titleId?: string;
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
                    ...text.label,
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