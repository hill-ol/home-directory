"use client";

import { X } from "@phosphor-icons/react/ssr";
import { AnimatePresence, motion } from "framer-motion";
import { useRef } from "react";

import ProjectHeader from "@/components/project/ProjectHeader";
import ProjectLinks from "@/components/project/ProjectLinks";
import ProjectMetaRow from "@/components/project/ProjectMetaRow";
import { PAGE_WIDTH, proseStyle } from "@/components/project/variants";
import type { Project } from "@/lib/content/schemas";
import IconButton from "@/components/ui/IconButton";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import { color, radius, shade } from "@/lib/theme";

const START_SCALE = 0.2;
const ESTIMATED_HEIGHT = 520;

function collapsedTransform(folderRect: DOMRect | null): string {
    if (!folderRect) return `scale(${START_SCALE})`;
    const x = folderRect.left + folderRect.width / 2 - window.innerWidth / 2;
    const y = folderRect.top + folderRect.height / 2 - window.innerHeight * 0.05 - (START_SCALE * ESTIMATED_HEIGHT) / 2;
    return `translate(${x}px, ${y}px) scale(${START_SCALE})`;
}

interface ProjectOverlayProps {
    project: Project | null;
    folderRect: DOMRect | null;
    onClose: () => void;
}

export default function ProjectOverlay({
    project,
    folderRect,
    onClose,
}: ProjectOverlayProps) {
    const dialogRef = useRef<HTMLDivElement>(null);
    const titleId = project ? `project-title-${project.slug}` : undefined;
    const collapsed = project ? collapsedTransform(folderRect) : null;

    useDialogA11y({
        open: project !== null,
        onClose,
        dialogRef,
    });


    return (
        <AnimatePresence>
            {project && collapsed && (
                <>
                    <motion.div
                        key="project-backdrop"
                        aria-hidden={true}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        onClick={onClose}
                        style={{
                            position: "fixed",
                            inset: 0,
                            zIndex: 100,
                            backgroundColor: shade.light,
                        }}
                    />

                    <div
                        style={{
                            position: "fixed",
                            top: "5vh",
                            left: "50%",
                            zIndex: 101,
                            width: `min(${PAGE_WIDTH}px, 92vw)`,
                            transform: "translateX(-50%)",
                        }}
                    >
                        <motion.div
                            ref={dialogRef}
                            key={`project-dialog-${project.slug}`}
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby={titleId}
                            tabIndex={-1}
                            initial={{
                                opacity: 0,
                                transform: collapsed,
                            }}
                            animate={{
                                opacity: 1,
                                transform: "translate(0px, 0px) scale(1)",
                            }}
                            exit={{
                                opacity: 0,
                                transform: collapsed,
                            }}
                            transition={{
                                type: "spring",
                                stiffness: 260,
                                damping: 28,
                                mass: 0.6,
                            }}
                            style={{
                                transformOrigin: "50% 0",
                                width: "100%",
                                maxHeight: "90vh",
                                display: "flex",
                                flexDirection: "column",
                                overflow: "hidden",
                                backgroundColor: color.card,
                                borderRadius: radius.panel,
                                boxShadow:
                                    "0 24px 80px rgba(28,25,23,0.22), " +
                                    "0 4px 16px rgba(28,25,23,0.08)",
                            }}
                        >
                            <ProjectHeader
                                filename={project.filename}
                                title={project.title}
                                variant="overlay"
                                titleId={titleId}
                            >
                                <IconButton
                                    icon={X}
                                    label={`Close ${project.title}`}
                                    onClick={onClose}
                                    size="sm"
                                    tone="accent"
                                    style={{ position: "absolute", top: "14px", right: "14px" }}
                                />
                            </ProjectHeader>

                            <div
                                style={{
                                    minHeight: 0,
                                    padding: "32px",
                                    overflowY: "auto",
                                    overscrollBehavior: "contain",
                                }}
                            >
                                <p style={proseStyle("overlay", "inkSecondary")}>
                                    {project.tagline}
                                </p>

                                <ProjectMetaRow
                                    project={project}
                                    variant="overlay"
                                />

                                <p style={proseStyle("overlay")}>
                                    {project.description}
                                </p>

                                <ProjectLinks project={project} variant="overlay" />
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}