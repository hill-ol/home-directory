"use client";

import { ArrowLeft } from "lucide-react";
import TextIcon from "@/components/ui/TextIcon";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

import ProjectHeader from "@/components/project/ProjectHeader";
import ProjectLinks from "@/components/project/ProjectLinks";
import ProjectMetaRow from "@/components/project/ProjectMetaRow";
import {
    projectDescriptionStyle,
    projectTaglineStyle,
} from "@/components/project/variants";
import type { Project } from "@/content/projects";
import { accentText } from "@/lib/hover";
import { color, font } from "@/lib/theme";

const fadeUp = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
};

const STAGGER = 0.06;

const enter = (step: number) => ({
    delay: step * STAGGER,
    duration: 0.35,
    ease: "easeOut" as const,
});

export default function ProjectContent({
    project,
}: {
    project: Project;
}) {
    const router = useRouter();

    return (
        <main
            style={{
                minHeight: "100vh",
                backgroundColor: color.cream,
                paddingTop: "80px",
                paddingBottom: "96px",
            }}
        >
            <div
                style={{
                    maxWidth: "680px",
                    margin: "0 auto",
                    padding: "0 24px",
                }}
            >
                <button
                    type="button"
                    onClick={() => router.push("/work")}
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "13px 0",
                        margin: "-13px 0 35px",
                        cursor: "pointer",
                        color: color.inkSecondary,
                        background: "none",
                        border: "none",
                        fontFamily:
                            font.system,
                        fontSize: "12px",
                        transition: "color 0.2s ease",
                    }}
                    {...accentText}
                >
                    <TextIcon icon={ArrowLeft} />
                    back to work
                </button>

                <motion.div
                    {...fadeUp}
                    transition={enter(0)}
                    style={{
                        marginBottom: "32px",
                        overflow: "hidden",
                        borderRadius: "8px",
                    }}
                >
                    <ProjectHeader
                        filename={project.filename}
                        title={project.title}
                        variant="page"
                    />
                </motion.div>

                <motion.p
                    {...fadeUp}
                    transition={enter(1)}
                    style={projectTaglineStyle("page")}
                >
                    {project.tagline}
                </motion.p>

                <motion.div
                    {...fadeUp}
                    transition={enter(2)}
                >
                    <ProjectMetaRow project={project} variant="page" />
                </motion.div>

                <motion.p
                    {...fadeUp}
                    transition={enter(3)}
                    style={projectDescriptionStyle("page")}
                >
                    {project.description}
                </motion.p>

                <motion.div
                    {...fadeUp}
                    transition={enter(4)}
                >
                    <ProjectLinks project={project} />
                </motion.div>
            </div>
        </main>
    );
}
