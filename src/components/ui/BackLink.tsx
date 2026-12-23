"use client";

import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import TextIcon from "@/components/ui/TextIcon";
import { accentText } from "@/lib/hover";
import { color, text, transition } from "@/lib/theme";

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
                padding: "13px 0",
                margin: "-13px 0 35px",
                color: color.inkSecondary,
                ...text.label,
                textDecoration: "none",
                transition: transition("color"),
                ...style,
            }}
            {...accentText}
        >
            <TextIcon icon={ArrowLeft} />
            {children}
        </Link>
    );
}