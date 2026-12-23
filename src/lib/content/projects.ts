import type { PlacedProject, Project } from "@/lib/content/schemas";

export function findProject(list: Project[], slug: string): Project | undefined {
    return list.find((p) => p.slug === slug);
}

export function placedProjects(list: Project[]): PlacedProject[] {
    return list.filter((project): project is PlacedProject => project.home !== undefined);
}