import type { ReactNode } from "react";

import SectionLabel from "@/components/SectionLabel";
import { caseStudy } from "@/lib/content/projects";
import type { Project } from "@/lib/content/schemas";

import { projectVariants, type ProjectVariant } from "./variants";
import { accentText } from "@/lib/hover";
import { color, hairline, line, text } from "@/lib/theme";

type Field = { label: string; value: ReactNode; muted?: boolean; wide?: boolean };

export default function ProjectMetaRow({ project, variant }: { project: Project; variant: ProjectVariant }) {
    const { rhythm } = projectVariants[variant];
    const page = variant === "page";
    const { client, team } = project;
    const fields: Field[] = [];

    if (client) {
        fields.push({
            label: "Client",
            value: client.href ? (
                <a
                    href={client.href}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                        color: color.pinkText,
                        textDecoration: "underline",
                        textUnderlineOffset: "3px",
                        transition: "color 0.2s ease",
                    }}
                    {...accentText}
                >
                    {client.name}
                </a>
            ) : (
                client.name
            ),
        });
    }
    fields.push({ label: "Role", value: project.role }, { label: "Period", value: project.period });
    if (!(page && caseStudy(project).stackGroups.length)) {
        fields.push({ label: "Stack", value: project.stack.join(", "), muted: true });
    }
    if (page && team) fields.push({ label: "Team", value: team, wide: true });

    return (
        <div
            style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "20px 32px",
                marginBottom: rhythm,
                paddingBottom: rhythm,
                borderBottom: hairline(line.card),
            }}
        >
            {fields.map(({ label, value, muted, wide }) => (
                <div key={label} style={wide ? { flexBasis: "100%" } : undefined}>
                    <SectionLabel style={{ marginBottom: "4px" }}>{label}</SectionLabel>

                    <div
                        style={{
                            color: muted ? color.inkSecondary : color.ink,
                            ...text.meta,
                        }}
                    >
                        {value}
                    </div>
                </div>
            ))}
        </div>
    );
}