"use client";

import { useEffect, useState } from "react";
import StackOrbit from "@/components/desktop/StackOrbit";
import FolderIcon, { folderOrigin } from "@/components/desktop/FolderIcon";
import OrgIcons from "@/components/desktop/OrgIcons";
import ResumeIcon from "@/components/desktop/ResumeIcon";
import MobileHome from "@/components/MobileHome";
import ProjectOverlay from "@/components/project/ProjectOverlay";
import { findProject, placedProjects, projectHref } from "@/lib/content/projects";
import { useContent } from "@/components/providers/ContentProvider";
import { useCommandPalette } from "@/components/providers/CommandPaletteProvider";
import ContextMenu from "@/components/desktop/ContextMenu";
import type { Project } from "@/lib/content/schemas";
import DesktopCanvas from "@/components/desktop/DesktopCanvas";
import Hero from "@/components/desktop/Hero";
import HomeEntrance from "@/components/desktop/HomeEntrance";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { media } from "@/lib/theme";

const PROJECT_HISTORY_KEY = "portfolioProjectSlug";

function folderRectFor(slug: string): DOMRect | null {
    const folders = document.querySelectorAll<HTMLElement>(`[data-folder="${CSS.escape(slug)}"]`);
    const visible = Array.from(folders).find((folder) => folder.getClientRects().length > 0);
    return visible ? folderOrigin(visible) : null;
}

export default function Home() {
    const { projects } = useContent();
    const { registerProjectOpener } = useCommandPalette();
    const desktopProjects = placedProjects(projects);
    const isDesktop = useMediaQuery(media.md);
    const [activeProject, setActiveProject] = useState<Project | null>(null);
    const [folderRect, setFolderRect] = useState<DOMRect | null>(null);

    function openProject(slug: string, rect: DOMRect | null) {
        const project = findProject(projects, slug);
        if (!project) return;

        // Keeps the state Next.js put on the entry, and changes the URL without a Next navigation.
        const existingState = typeof window.history.state === "object" ? window.history.state : {};
        const openSlug = existingState?.[PROJECT_HISTORY_KEY];
        if (openSlug === slug) return;

        setFolderRect(rect);
        setActiveProject(project);

        const entry = { ...existingState, [PROJECT_HISTORY_KEY]: slug };
        if (typeof openSlug === "string") {
            window.history.replaceState(entry, "", projectHref(slug));
        } else {
            window.history.pushState(entry, "", projectHref(slug));
        }
    }

    // Opening pushed one entry, so closing steps back to it rather than pushing another.
    const closeProject = () => window.history.back();

    useEffect(() => registerProjectOpener((slug) => openProject(slug, folderRectFor(slug))));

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
                            active={project.slug === activeProject?.slug}
                        />
                    ))}

                    <Hero />
                </DesktopCanvas>

                <div className="block md:hidden">
                    <MobileHome onFolderClick={openProject} activeSlug={activeProject?.slug} />
                </div>
            </HomeEntrance>

            <ProjectOverlay
                variant={isDesktop ? "window" : "modal"}
                project={activeProject}
                folderRect={folderRect}
                onClose={closeProject}
            />
        </>
    );
}