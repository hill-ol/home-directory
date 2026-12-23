"use client";

import Link from "next/link";
import WorkRow from "@/components/work/WorkRow";
import Page from "@/components/ui/Page";
import PageHeader from "@/components/ui/PageHeader";
import { useContent } from "@/components/providers/ContentProvider";
import FadeIn from "@/components/ui/FadeIn";
import Reveal from "@/components/ui/Reveal";

export default function WorkPage() {
    const { projects } = useContent();

    return (
        <Page>
            <FadeIn>
                <PageHeader title="Projects">
                    A selection of things I&apos;ve built: full-stack products,
                    research tools, and everything in between.
                </PageHeader>
            </FadeIn>

            <div>
                {projects.map((project, i) => (
                    <Reveal key={project.slug} delay={Math.min(i, 4) * 0.05}>
                        <Link href={`/projects/${project.slug}`} style={{ textDecoration: "none" }}>
                            <WorkRow project={project} />
                        </Link>
                    </Reveal>
                ))}
            </div>
        </Page>
    );
}
