import { findProject } from "@/lib/content/projects";
import type { Project, ResearchEntry, ResearchSource } from "@/lib/content/schemas";

function resolveResearchEntry(source: ResearchSource, list: Project[]): ResearchEntry[] {
    if (!("project" in source)) return [source];

    const { project: slug, ...presentation } = source;
    const match = findProject(list, slug);

    if (!match) {
        console.error(`Research entry ${source.number} references unknown project "${slug}", skipping it.`);
        return [];
    }

    return [{
        ...presentation,
        slug: match.slug,
        title: match.title,
        tagline: match.tagline,
        abstract: match.description,
        stack: match.stack,
    }];
}

export function resolveResearch(list: ResearchSource[], projectList: Project[]): ResearchEntry[] {
    return list.flatMap((source) => resolveResearchEntry(source, projectList));
}