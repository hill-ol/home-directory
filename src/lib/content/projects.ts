import type { PlacedProject, Project } from "@/lib/content/schemas";

export const projectHref = (slug: string) => `/projects/${slug}`;

export function findProject(list: Project[], slug: string): Project | undefined {
    return list.find((p) => p.slug === slug);
}

export function placedProjects(list: Project[]): PlacedProject[] {
    return list.filter((project): project is PlacedProject => project.home !== undefined);
}

export function caseStudy(project: Project) {
    const shots = project.gallery ?? [];
    const { problem, solution } = project;

    return {
        hero: shots.filter((shot) => !shot.title),
        steps: shots.filter((shot) => shot.title),
        problemSolution: problem && solution ? { problem, solution } : null,
        contributions: project.contributions ?? [],
        stackGroups: project.stackGroups ?? [],
    };
}

export function hasCaseStudy(project: Project): boolean {
    const c = caseStudy(project);
    return Boolean(c.problemSolution || c.hero.length || c.steps.length || c.contributions.length || c.stackGroups.length);
}
