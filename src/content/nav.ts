import { BookOpen, Briefcase, FlaskConical, House, PenLine, type LucideIcon } from "lucide-react";

export interface NavLink {
    href: string;
    label: string;
    /** Lucide icon for the nav bars. */
    icon: LucideIcon;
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
        icon: PenLine,
        desktop: true,
    },
    {
        href: "/research",
        label: "research",
        icon: FlaskConical,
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
