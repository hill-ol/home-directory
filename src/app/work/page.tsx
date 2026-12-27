"use client";

import Link from "next/link";
import WorkRow from "@/components/work/WorkRow";
import Page from "@/components/ui/Page";
import PageHeader from "@/components/ui/PageHeader";
import { useContent } from "@/components/providers/ContentProvider";
import { projectHref } from "@/lib/content/projects";
import FadeIn from "@/components/ui/FadeIn";
import Reveal from "@/components/ui/Reveal";

export default function WorkPage() {
    const { projects, pages } = useContent();

    return (
        <Page>
            <FadeIn>
                <PageHeader title="Projects">{pages.work.intro}</PageHeader>
            </FadeIn>

            <div>
                {projects.map((project, i) => (
                    <Reveal key={project.slug} delay={Math.min(i, 4) * 0.05}>
                        <Link href={projectHref(project.slug)} style={{ textDecoration: "none" }}>
                            <WorkRow project={project} />
                        </Link>
                    </Reveal>
                ))}
            </div>
        </Page>
    );
}
