import FactList, { type Fact } from "@/components/ui/FactList";
import InlineLink from "@/components/ui/InlineLink";
import { caseStudy } from "@/lib/content/projects";
import type { Project } from "@/lib/content/schemas";

import { projectVariants, type ProjectVariant } from "./variants";
import { hairline, line } from "@/lib/theme";

export default function ProjectMetaRow({ project, variant }: { project: Project; variant: ProjectVariant }) {
    const { rhythm } = projectVariants[variant];
    const page = variant === "page";
    const { client, team } = project;
    const fields: Fact[] = [];

    if (client) {
        fields.push({
            label: "Client",
            value: client.href ? (
                <InlineLink href={client.href} external>
                    {client.name}
                </InlineLink>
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
        <FactList
            facts={fields}
            style={{ marginBottom: rhythm, paddingBottom: rhythm, borderBottom: hairline(line.card) }}
        />
    );
}
