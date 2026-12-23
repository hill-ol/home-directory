import type { CSSProperties } from "react";
import { color, radius, text } from "@/lib/theme";

export type ProjectVariant = "overlay" | "page";

export const PAGE_WIDTH = 680;
export const CONTENT_WIDTH = PAGE_WIDTH - 48;

export const projectVariants = {
    overlay: {
        headerPadding: "28px 32px 24px",
        headerRadius: undefined,
        titleSize: "clamp(30px, 4vw, 44px)",
        rhythm: "28px",
    },
    page: {
        headerPadding: "28px 24px",
        headerRadius: radius.card,
        titleSize: "clamp(34px, 5vw, 52px)",
        rhythm: "40px",
    },
} satisfies Record<ProjectVariant, { headerPadding: string; headerRadius: string | undefined; titleSize: string; rhythm: string }>;

export function proseStyle(variant: ProjectVariant, tone: "ink" | "inkSecondary" = "ink"): CSSProperties {
    return {
        ...text.body,
        margin: `0 0 ${projectVariants[variant].rhythm}`,
        color: color[tone],
    };
}