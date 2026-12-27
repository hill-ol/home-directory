import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { ArrowSquareOut, EnvelopeSimple, FileText } from "@phosphor-icons/react/ssr";

import type { SiteContent } from "@/lib/content/site";
import { navLinks } from "@/lib/nav";

export const COMMAND_GROUPS = ["Pages", "Projects", "Links"] as const;
export type CommandGroup = (typeof COMMAND_GROUPS)[number];

export type CommandTarget =
    | { kind: "page"; href: string }
    | { kind: "project"; slug: string }
    | { kind: "link"; href: string; external: boolean };

export interface Command {
    id: string;
    group: CommandGroup;
    label: string;
    detail?: string;
    icon?: PhosphorIcon;
    keywords: string;
    target: CommandTarget;
}

const LINK_ORDER = ["resume", "github", "linkedin", "email"] as const;

const LINK_ICONS: Record<(typeof LINK_ORDER)[number], PhosphorIcon> = {
    resume: FileText,
    github: ArrowSquareOut,
    linkedin: ArrowSquareOut,
    email: EnvelopeSimple,
};

export function buildCommands({ projects, contact }: Pick<SiteContent, "projects" | "contact">): Command[] {
    const pages = navLinks.map((link): Command => ({
        id: `page:${link.href}`,
        group: "Pages",
        label: link.label,
        icon: link.icon,
        keywords: link.href,
        target: { kind: "page", href: link.href },
    }));

    const projectCommands = projects.map((project): Command => ({
        id: `project:${project.slug}`,
        group: "Projects",
        label: project.title,
        detail: project.filename,
        keywords: [project.tagline, ...project.stack].join(" "),
        target: { kind: "project", slug: project.slug },
    }));

    const links = LINK_ORDER.map((key): Command => {
        const link = contact[key];
        return {
            id: `link:${key}`,
            group: "Links",
            label: link.label,
            detail: link.display,
            icon: LINK_ICONS[key],
            keywords: key,
            target: { kind: "link", href: link.href, external: link.external },
        };
    });

    return [...pages, ...projectCommands, ...links];
}

export function filterCommands(commands: Command[], query: string): Command[] {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return commands;

    const groupIndex = (command: Command) => COMMAND_GROUPS.indexOf(command.group);

    return commands
        .flatMap((command) => {
            const label = command.label.toLowerCase();
            const haystack = [label, command.detail ?? "", command.keywords].join(" ").toLowerCase();
            if (!terms.every((term) => haystack.includes(term))) return [];

            const score = label.startsWith(terms[0]) ? 0 : label.includes(terms[0]) ? 1 : 2;
            return [{ command, score }];
        })
        .sort((a, b) => groupIndex(a.command) - groupIndex(b.command) || a.score - b.score)
        .map(({ command }) => command);
}