"use client";

import { useState, useCallback, useEffect } from "react";
import StackOrbit from "@/components/StackOrbit";
import FolderIcon from "@/components/FolderIcon";
import OrgIcons from "@/components/OrgIcons";
import ResumeIcon from "@/components/ResumeIcon";
import MobileHome from "@/components/MobileHome";
import ProjectOverlay from "@/components/ProjectOverlay";
import { findProject, placedProjects } from "@/lib/content/projects";
import { useContent } from "@/components/ContentProvider";
import ContextMenu from "@/components/ContextMenu";
import type { Project } from "@/lib/content/schemas";
import DesktopCanvas from "@/components/DesktopCanvas";
import DesktopHero from "@/components/DesktopHero";
import HomeEntrance from "@/components/HomeEntrance";

const PROJECT_HISTORY_KEY = "portfolioProjectSlug";

export default function Home() {
    const { projects } = useContent();
    const desktopProjects = placedProjects(projects);
    const [activeProject, setActiveProject] = useState<Project | null>(null);
    const [folderRect, setFolderRect] = useState<DOMRect | null>(null);

    const openProject = useCallback((slug: string, rect: DOMRect) => {
        const project = findProject(projects, slug);
        if (!project) return;
        
        setFolderRect(rect);
        setActiveProject(project);

        // Preserve any state Next.js already placed in the history entry 
        const existingState =
            typeof window.history.state === "object"
                ? window.history.state
                : {};
        
        // Update URL without triggering Next.js navigation
        window.history.pushState({
            ...existingState,
            [PROJECT_HISTORY_KEY]: slug,
        }, "", `/projects/${slug}`);
    }, [projects]);

    const closeProject = useCallback(() => {
        // Opening an overlay always adds one history entry, so closing should
        // return to the entry that preceded it instead of creating another.
        window.history.back();
    }, []);

    // Handle browser back button - close overlay if open
    useEffect(() => {
        const handlePopState = (e: PopStateEvent) => {
            const slug = e.state?.[PROJECT_HISTORY_KEY];
            
            if (typeof slug !== "string") {
                setActiveProject(null);
                return
            }

            setActiveProject(findProject(projects, slug) ?? null);
        };
        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, [projects]);

    return (
        <>
            <HomeEntrance>
                {/* Desktop */}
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

                    <DesktopHero />
                </DesktopCanvas>

                {/* Mobile */}
                <div className="block md:hidden">
                    <MobileHome onFolderClick={openProject} />
                </div>
            </HomeEntrance>

            <ProjectOverlay project={activeProject} folderRect={folderRect} onClose={closeProject} />
        </>
    );
}
