"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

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
import { PAGE_WIDTH, proseStyle } from "@/components/project/variants";
import BackLink from "@/components/ui/BackLink";
import Page from "@/components/ui/Page";
import { caseStudy } from "@/lib/content/projects";
import type { Project } from "@/lib/content/schemas";

const hidden = { opacity: 0, y: 12 };
const shown = { opacity: 1, y: 0 };
const timing = (step = 0) => ({ delay: step * 0.06, duration: 0.35, ease: "easeOut" as const });

function Enter({ step, children }: { step: number; children: ReactNode }) {
    return (
        <motion.div initial={hidden} animate={shown} transition={timing(step)}>
            {children}
        </motion.div>
    );
}

function Reveal({ children }: { children: ReactNode }) {
    return (
        <motion.div
            initial={hidden}
            whileInView={shown}
            viewport={{ once: true, margin: "0px 0px -60px 0px" }}
            transition={timing()}
        >
            {children}
        </motion.div>
    );
}

export default function ProjectContent({ project }: { project: Project }) {
    const { hero, steps, problemSolution, contributions, stackGroups } = caseStudy(project);

    return (
        <Page maxWidth={`${PAGE_WIDTH}px`}>
            <BackLink href="/work">back to work</BackLink>

            <Enter step={0}>
                <div style={{ marginBottom: "32px" }}>
                    <ProjectHeader filename={project.filename} title={project.title} variant="page" />
                </div>
            </Enter>

            <Enter step={1}>
                <p style={proseStyle("page", "inkSecondary")}>{project.tagline}</p>
            </Enter>

            {hero.length > 0 && (
                <Enter step={2}>
                    <ShotStrip shots={hero} />
                </Enter>
            )}

            <Enter step={3}>
                <ProjectMetaRow project={project} variant="page" />
            </Enter>

            <Reveal>
                {problemSolution ? (
                    <ProblemSolution {...problemSolution} />
                ) : (
                    <p style={proseStyle("page")}>{project.description}</p>
                )}
            </Reveal>

            {contributions.length > 0 && (
                <Reveal>
                    <CaseSection title="What I built">
                        <Contributions items={contributions} />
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

            {stackGroups.length > 0 && (
                <Reveal>
                    <CaseSection title="Stack">
                        <StackGroups groups={stackGroups} />
                    </CaseSection>
                </Reveal>
            )}

            <Reveal>
                <ProjectLinks project={project} variant="page" />
            </Reveal>
        </Page>
    );
}