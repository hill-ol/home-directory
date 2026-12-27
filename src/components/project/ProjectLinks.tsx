import PillLink from "@/components/ui/PillLink";
import { hasCaseStudy, projectHref } from "@/lib/content/projects";
import type { Project } from "@/lib/content/schemas";

import type { ProjectVariant } from "./variants";

export default function ProjectLinks({ project, variant }: { project: Project; variant: ProjectVariant }) {
    return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
            {variant === "overlay" && hasCaseStudy(project) && (
                <PillLink href={projectHref(project.slug)}>Read the case study</PillLink>
            )}
            {project.github && <PillLink href={project.github} external>GitHub</PillLink>}
            {project.live && <PillLink href={project.live} external>Live</PillLink>}
        </div>
    );
}