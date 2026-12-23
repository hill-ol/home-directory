"use client";

import { useEffect, useState } from "react";
import StackOrbit from "@/components/desktop/StackOrbit";
import FolderIcon from "@/components/desktop/FolderIcon";
import OrgIcons from "@/components/desktop/OrgIcons";
import ResumeIcon from "@/components/desktop/ResumeIcon";
import MobileHome from "@/components/MobileHome";
import ProjectOverlay from "@/components/project/ProjectOverlay";
import { findProject, placedProjects } from "@/lib/content/projects";
import { useContent } from "@/components/providers/ContentProvider";
import ContextMenu from "@/components/desktop/ContextMenu";
import type { Project } from "@/lib/content/schemas";
import DesktopCanvas from "@/components/desktop/DesktopCanvas";
import Hero from "@/components/desktop/Hero";
import HomeEntrance from "@/components/desktop/HomeEntrance";

const PROJECT_HISTORY_KEY = "portfolioProjectSlug";

export default function Home() {
    const { projects } = useContent();
    const desktopProjects = placedProjects(projects);
    const [activeProject, setActiveProject] = useState<Project | null>(null);
    const [folderRect, setFolderRect] = useState<DOMRect | null>(null);

    function openProject(slug: string, rect: DOMRect) {
        const project = findProject(projects, slug);
        if (!project) return;

        setFolderRect(rect);
        setActiveProject(project);

        // Keeps the state Next.js put on the entry, and changes the URL without a Next navigation.
        const existingState = typeof window.history.state === "object" ? window.history.state : {};
        window.history.pushState({ ...existingState, [PROJECT_HISTORY_KEY]: slug }, "", `/projects/${slug}`);
    }

    // Opening pushed one entry, so closing steps back to it rather than pushing another.
    const closeProject = () => window.history.back();

    useEffect(() => {
        const handlePopState = (e: PopStateEvent) => {
            const slug = e.state?.[PROJECT_HISTORY_KEY];
            setActiveProject(typeof slug === "string" ? (findProject(projects, slug) ?? null) : null);
        };
        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, [projects]);

    return (
        <>
            <HomeEntrance>
                <DesktopCanvas after={<ContextMenu />}>
                    <StackOrbit />
                    <OrgIcons />
                    <ResumeIcon />

                    {desktopProjects.map((project) => (
                        <FolderIcon
                            key={project.slug}
                            label={project.filename}
                            slug={project.slug}
                            variant="desktop"
                            position={project.home}
                            onClick={openProject}
                        />
                    ))}

                    <Hero />
                </DesktopCanvas>

                <div className="block md:hidden">
                    <MobileHome onFolderClick={openProject} />
                </div>
            </HomeEntrance>

            <ProjectOverlay project={activeProject} folderRect={folderRect} onClose={closeProject} />
        </>
    );
}
