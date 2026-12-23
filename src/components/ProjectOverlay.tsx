"use client";

import { X } from "@phosphor-icons/react/ssr";
import { AnimatePresence, motion } from "framer-motion";
import { useRef } from "react";

import ProjectHeader from "@/components/project/ProjectHeader";
import ProjectLinks from "@/components/project/ProjectLinks";
import ProjectMetaRow from "@/components/project/ProjectMetaRow";
import {
    projectDescriptionStyle,
    projectTaglineStyle,
} from "@/components/project/variants";
import type { Project } from "@/lib/content/schemas";
import IconButton from "@/components/ui/IconButton";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import { color, radius, shade } from "@/lib/theme";

const START_SCALE = 0.2;
const ESTIMATED_HEIGHT = 520;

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

    useDialogA11y({
        open: project !== null,
        onClose,
        dialogRef,
    });

    /*
     * One `transform` string, not separate x/y/scale: Framer Motion runs a
     * `transform` animation on the compositor, but independent transforms on
     * the main thread. Scaling from the top centre keeps the height estimate's
     * error scaled down by START_SCALE.
     */
    const collapsedTransform = (() => {
        if (!folderRect || typeof window === "undefined") {
            return `scale(${START_SCALE})`;
        }

        const folderCenterX = folderRect.left + folderRect.width / 2;
        const folderCenterY = folderRect.top + folderRect.height / 2;

        const originX = window.innerWidth / 2;
        const originY = window.innerHeight * 0.05;

        const x = folderCenterX - originX;
        const y =
            folderCenterY - originY - (START_SCALE * ESTIMATED_HEIGHT) / 2;

        return `translate(${x}px, ${y}px) scale(${START_SCALE})`;
    })();

    return (
        <AnimatePresence>
            {project && (
                <>
                    {/* Decorative backdrop; the dialog contains its own close button. */}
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

                    {/*
                     * This wrapper is responsible only for positioning.
                     * Keeping the centering transform separate prevents it
                     * from conflicting with Framer Motion's transforms.
                     */}
                    <div
                        style={{
                            position: "fixed",
                            top: "5vh",
                            left: "50%",
                            zIndex: 101,
                            width: "min(680px, 92vw)",
                            transform: "translateX(-50%)",
                        }}
                    >
                        <motion.div
                            ref={dialogRef}
                            key={`project-dialog-${project.slug}`}
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby={`project-title-${project.slug}`}
                            tabIndex={-1}
                            initial={{
                                opacity: 0,
                                transform: collapsedTransform,
                            }}
                            animate={{
                                opacity: 1,
                                transform: "translate(0px, 0px) scale(1)",
                            }}
                            exit={{
                                opacity: 0,
                                transform: collapsedTransform,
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
                                titleId={`project-title-${project.slug}`}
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

                            {/* Scrollable dialog content */}
                            <div
                                style={{
                                    maxHeight: "calc(90vh - 140px)",
                                    padding: "32px",
                                    overflowY: "auto",
                                    overscrollBehavior: "contain",
                                }}
                            >
                                <p style={projectTaglineStyle("overlay")}>
                                    {project.tagline}
                                </p>

                                <ProjectMetaRow
                                    project={project}
                                    variant="overlay"
                                />

                                <p
                                    style={projectDescriptionStyle(
                                        "overlay",
                                    )}
                                >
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
