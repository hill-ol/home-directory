"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import TextIcon from "@/components/ui/TextIcon";
import { accentPill } from "@/lib/hover";
import { color, font, hairline, line } from "@/lib/theme";

const SIZES = {
    sm: { fontSize: "12px", padding: "6px 16px" },
    md: { fontSize: "13px", padding: "8px 24px" },
};

/*
 * The outlined pill link: project links, the research link, the 404 way home.
 * `back` puts a left arrow before the label; otherwise a right arrow follows it.
 * External links open in a new tab.
 */
export default function PillLink({
    href,
    children,
    size = "sm",
    back = false,
    external = false,
}: {
    href: string;
    children: React.ReactNode;
    size?: keyof typeof SIZES;
    back?: boolean;
    external?: boolean;
}) {
    const style: React.CSSProperties = {
        width: "fit-content",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        ...SIZES[size],
        color: color.ink,
        fontFamily: font.system,
        textDecoration: "none",
        border: hairline(line.pill),
        borderRadius: "20px",
        transition: "border-color 0.2s, color 0.2s",
    };

    const content = back ? (
        <><TextIcon icon={ArrowLeft} />{children}</>
    ) : (
        <>{children}<TextIcon icon={ArrowRight} /></>
    );

    return external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" style={style} {...accentPill}>
            {content}
        </a>
    ) : (
        <Link href={href} style={style} {...accentPill}>
            {content}
        </Link>
    );
}
