import { notFound } from "next/navigation";

import ProjectContent from "@/components/project/ProjectContent";
import { findProject } from "@/lib/content/projects";
import { content } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

type Params = { params: Promise<{ slug: string }> };

async function projectFor({ params }: Params) {
    const { slug } = await params;
    return findProject(content.projects, slug);
}

export function generateStaticParams() {
    return content.projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: Params) {
    const project = await projectFor(props);
    return project ? pageMetadata(project.title, { description: project.tagline, ogDescription: project.tagline }) : {};
}

export default async function ProjectPage(props: Params) {
    const project = await projectFor(props);
    if (!project) notFound();
    return <ProjectContent project={project} />;
}
