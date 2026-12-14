import type { CSSProperties } from "react";
import { color, text } from "@/lib/theme";

export type ProjectVariant = "overlay" | "page";

type VariantTokens = {
    /** Padding on the pink header block. */
    headerPadding: string;
    headerRadius?: string;
    titleSize: string;
    /** Vertical gap below the tagline, the metadata row, and the description. */
    rhythm: string;
};

export const projectVariants: Record<ProjectVariant, VariantTokens> = {
    overlay: {
        headerPadding: "28px 32px 24px",
        titleSize: "clamp(30px, 4vw, 44px)",
        rhythm: "28px",
    },
    page: {
        headerPadding: "28px 24px",
        headerRadius: "8px",
        titleSize: "clamp(34px, 5vw, 52px)",
        rhythm: "40px",
    },
};

export function projectTaglineStyle(
    variant: ProjectVariant,
): CSSProperties {
    const { rhythm } = projectVariants[variant];

    return {
        ...text.body,
        margin: `0 0 ${rhythm}`,
        color: color.inkSecondary,
    };
}

export function projectDescriptionStyle(
    variant: ProjectVariant,
): CSSProperties {
    const { rhythm } = projectVariants[variant];

    return {
        ...text.body,
        margin: `0 0 ${rhythm}`,
        color: color.ink,
    };
}