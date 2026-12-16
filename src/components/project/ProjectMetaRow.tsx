import type { ReactNode } from "react";

import SectionLabel from "@/components/SectionLabel";
import type { Project } from "@/content/projects";

import { projectVariants, type ProjectVariant } from "./variants";
import { color, font, hairline, line } from "@/lib/theme";

interface ProjectMetaRowProps {
    project: Project;
    variant: ProjectVariant;
}

type Field = { label: string; value: ReactNode; muted?: boolean; wide?: boolean };

export default function ProjectMetaRow({
                                           project,
                                           variant,
                                       }: ProjectMetaRowProps) {
    const { rhythm } = projectVariants[variant];
    const page = variant === "page";
    const { client } = project;

    const fields: Field[] = [
        ...(client
            ? [
                {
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
                            }}
                        >
                            {client.name}
                        </a>
                    ) : (
                        client.name
                    ),
                },
            ]
            : []),
        { label: "Role", value: project.role },
        { label: "Period", value: project.period },
        ...(page && project.stackGroups?.length
            ? []
            : [{ label: "Stack", value: project.stack.join(", "), muted: true }]),
        ...(page && project.team
            ? [{ label: "Team", value: project.team, wide: true }]
            : []),
    ];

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
                            fontFamily: font.body,
                            fontSize: "15px",
                            lineHeight: 1.5,
                        }}
                    >
                        {value}
                    </div>
                </div>
            ))}
        </div>
    );
}