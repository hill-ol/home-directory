import { notFound } from "next/navigation";

import ProjectContent from "@/components/project/ProjectContent";
import { findProject } from "@/lib/content/projects";
import { getSiteContent } from "@/lib/content/site";
import { pageMetadata } from "@/lib/page-metadata";

type Params = { params: Promise<{ slug: string }> };

async function projectFor({ params }: Params) {
    const { slug } = await params;
    const { projects } = await getSiteContent();
    return findProject(projects, slug);
}

export async function generateStaticParams() {
    const { projects } = await getSiteContent();
    return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: Params) {
    const project = await projectFor(props);
    return project ? pageMetadata(project.title, project.tagline, project.tagline) : {};
}

export default async function ProjectPage(props: Params) {
    const project = await projectFor(props);
    if (!project) notFound();
    return <ProjectContent project={project} />;
}
