"use client";

import { ArrowLeft } from "@phosphor-icons/react/ssr";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import TextIcon from "@/components/ui/TextIcon";
import {
    CaseSection,
    Contributions,
    ProblemSolution,
    ShotStrip,
    StackGroups,
    Walkthrough,
} from "@/components/project/CaseStudy";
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

function Reveal({ children }: { children: ReactNode }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -60px 0px" }}
            transition={{ duration: 0.35, ease: "easeOut" }}
        >
            {children}
        </motion.div>
    );
}

export default function ProjectContent({
                                           project,
                                       }: {
    project: Project;
}) {
    const router = useRouter();
    const shots = project.gallery ?? [];
    const hero = shots.filter((shot) => !shot.title);
    const steps = shots.filter((shot) => shot.title);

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
                        fontFamily: font.body,
                        fontSize: "14px",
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

                {hero.length > 0 && (
                    <motion.div {...fadeUp} transition={enter(2)}>
                        <ShotStrip shots={hero} />
                    </motion.div>
                )}

                <motion.div {...fadeUp} transition={enter(3)}>
                    <ProjectMetaRow project={project} variant="page" />
                </motion.div>

                <Reveal>
                    {project.problem && project.solution ? (
                        <ProblemSolution
                            problem={project.problem}
                            solution={project.solution}
                        />
                    ) : (
                        <p style={projectDescriptionStyle("page")}>
                            {project.description}
                        </p>
                    )}
                </Reveal>

                {project.contributions && project.contributions.length > 0 && (
                    <Reveal>
                        <CaseSection title="What I built">
                            <Contributions items={project.contributions} />
                        </CaseSection>
                    </Reveal>
                )}

                {steps.length > 0 && (
                    <Reveal>
                        <CaseSection title="How it works">
                            <Walkthrough steps={steps} />
                        </CaseSection>
                    </Reveal>
                )}

                {project.stackGroups && project.stackGroups.length > 0 && (
                    <Reveal>
                        <CaseSection title="Stack">
                            <StackGroups groups={project.stackGroups} />
                        </CaseSection>
                    </Reveal>
                )}

                <Reveal>
                    <ProjectLinks project={project} variant="page" />
                </Reveal>
            </div>
        </main>
    );
}