"use client";

import PillLink from "@/components/ui/PillLink";
import type { Project } from "@/lib/content/schemas";

import type { ProjectVariant } from "./variants";

function hasCaseStudy(project: Project) {
    return Boolean(
        (project.problem && project.solution) ||
        project.contributions?.length ||
        project.gallery?.length ||
        project.stackGroups?.length,
    );
}

export default function ProjectLinks({
                                         project,
                                         variant,
                                     }: {
    project: Project;
    variant: ProjectVariant;
}) {
    const caseStudy = variant === "overlay" && hasCaseStudy(project);

    return (
        <div
            style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
            }}
        >
            {caseStudy && (
                <PillLink href={`/projects/${project.slug}`}>
                    Read the case study
                </PillLink>
            )}

            {project.github && (
                <PillLink href={project.github} external>GitHub</PillLink>
            )}

            {project.live && (
                <PillLink href={project.live} external>Live</PillLink>
            )}
        </div>
    );
}