"use client";

import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import TextIcon from "@/components/ui/TextIcon";
import { accentPill } from "@/lib/hover";
import { color, font, hairline, line, radius, size } from "@/lib/theme";

const SIZES = {
    sm: { fontSize: size.label, padding: "6px 16px" },
    md: { fontSize: size.meta, padding: "8px 24px" },
};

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
        fontFamily: font.body,
        textDecoration: "none",
        border: hairline(line.pill),
        borderRadius: radius.pill,
        transition: "border-color 0.2s, color 0.2s",
    };

    const content = back ? (
        <><TextIcon icon={ArrowLeft} />{children}</>
    ) : children;

    return (
        <Link
            href={href}
            style={style}
            {...(external && { target: "_blank", rel: "noopener noreferrer" })}
            {...accentPill}
        >
            {content}
        </Link>
    );
}