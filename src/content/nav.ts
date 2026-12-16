import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { BookOpen, Briefcase, Flask, House, PencilLine } from "@phosphor-icons/react/ssr";

export interface NavLink {
    href: string;
    label: string;
    /** Phosphor icon for the nav bars. */
    icon: PhosphorIcon;
    /** Present on the entries the desktop menu bar lists. */
    desktop?: true;
}

/*
 * One list for both bars. The desktop bar is the subset marked `desktop`:
 * home is already reachable from the wordmark at the left of that bar, and
 * coursework is reached from the readme page rather than the top level.
 */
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
