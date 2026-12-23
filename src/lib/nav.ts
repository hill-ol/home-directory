import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { BookOpen, Briefcase, Flask, House, PencilLine } from "@phosphor-icons/react/ssr";

export interface NavLink {
    href: string;
    label: string;
    icon: PhosphorIcon;
    desktop?: true;
}

export const navLinks: NavLink[] = [
    {
        href: "/",
        label: "home",
        icon: House,
    },
    {
        href: "/work",
        label: "work",
        icon: Briefcase,
        desktop: true,
    },
    {
        href: "/readme",
        label: "readme",
        icon: PencilLine,
        desktop: true,
    },
    {
        href: "/research",
        label: "research",
        icon: Flask,
        desktop: true,
    },
    {
        href: "/coursework",
        label: "courses",
        icon: BookOpen,
    },
];

export const homeLink = navLinks[0];

export const desktopNavLinks = navLinks.filter((link) => link.desktop);
