"use client";

import PillLink from "@/components/ui/PillLink";
import type { Project } from "@/content/projects";

export default function ProjectLinks({ project }: { project: Project }) {
    return (
        <div
            style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
            }}
        >
            {project.github && (
                <PillLink href={project.github} external>GitHub</PillLink>
            )}

            {project.live && (
                <PillLink href={project.live} external>Live</PillLink>
            )}
        </div>
    );
}
