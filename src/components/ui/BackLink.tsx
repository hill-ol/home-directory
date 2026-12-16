"use client";

import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import TextIcon from "@/components/ui/TextIcon";
import { accentText } from "@/lib/hover";
import { color, font } from "@/lib/theme";

/**
 * The small return link above a page header: "← back to desktop" on
 * `/research`, "← back to readme" on `/coursework`.
 *
 * The arrow is part of the component rather than the caller's text, because
 * it was typed by hand in both places and only one of them is a real arrow
 * if you are not careful.
 *
 * `ProjectContent` keeps its own, which is a button calling `router.push`
 * rather than a link, so it is not the same element at all.
 */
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
                fontFamily: font.body,
                fontSize: "14px",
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
