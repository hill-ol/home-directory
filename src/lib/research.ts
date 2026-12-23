import { findProject } from "@/lib/projects";
import type { Project, ResearchEntry, ResearchSource } from "@/lib/schemas";

/*
 * Entries that name a project read their prose off it, so the abstracts are
 * not duplicated between the research entry and the project.
 */
function resolveResearchEntry(source: ResearchSource, list: Project[]): ResearchEntry {
    if (!("project" in source)) return source;

    const { project: slug, ...presentation } = source;
    const match = findProject(list, slug);

    if (!match) {
        throw new Error(`Research entry ${source.number} references unknown project "${slug}".`);
    }

    return {
        ...presentation,
        slug: match.slug,
        title: match.title,
        tagline: match.tagline,
        abstract: match.description,
        stack: match.stack,
    };
}

export function resolveResearch(list: ResearchSource[], projectList: Project[]): ResearchEntry[] {
    return list.map((source) => resolveResearchEntry(source, projectList));
}
