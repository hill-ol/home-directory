import { findProject } from "@/lib/content/projects";
import { getSiteContent } from "@/lib/content/site";
import type { Metadata } from "next";

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const { projects, bio } = await getSiteContent();
    const project = findProject(projects, slug);
    if (!project) return {};

    return {
        title: project.title,
        description: project.tagline,
        openGraph: {
            title: `${project.title} | ${bio.name}`,
            description: project.tagline,
            images: [{ url: "/og", width: 1200, height: 630 }],
        },
        twitter: {
            card: "summary_large_image",
            title: `${project.title} | ${bio.name}`,
            description: project.tagline,
            images: ["/og"],
        },
    };
}

export default function ProjectLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}
