"use client";

import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import TextIcon from "@/components/ui/TextIcon";
import { accentText } from "@/lib/hover";
import { color, text } from "@/lib/theme";

export default function BackLink({
    href,
    children,
    style,
}: {
    href: string;
    children: React.ReactNode;
    style?: React.CSSProperties;
}) {
    return (
        <Link
            href={href}
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                // A 44px tap target without moving anything: the padding is paid back in margin.
                padding: "13px 0",
                margin: "-13px 0 35px",
                color: color.inkSecondary,
                ...text.label,
                textDecoration: "none",
                transition: "color 0.2s",
                ...style,
            }}
            {...accentText}
        >
            <TextIcon icon={ArrowLeft} />
            {children}
        </Link>
    );
}
