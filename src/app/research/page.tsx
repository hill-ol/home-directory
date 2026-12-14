"use client";

import { motion } from "framer-motion";

import PosterImage from "@/components/PosterImage";
import Pill from "@/components/Pill";
import SectionLabel from "@/components/SectionLabel";
import BackLink from "@/components/ui/BackLink";
import Page from "@/components/ui/Page";
import PageHeader from "@/components/ui/PageHeader";
import PillLink from "@/components/ui/PillLink";
import { useContent } from "@/components/ContentProvider";
import { color, font, line, text } from "@/lib/theme";

export default function ResearchPage() {
    const { research } = useContent();
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
        >
            <Page>
                <BackLink href="/">back to desktop</BackLink>

                <PageHeader title="Research">
                    Undergraduate and pre-collegiate research across quantum
                    computing, database systems, and environmental chemistry.
                </PageHeader>


                    {research.map((entry, index) => (
                        <motion.article
                            key={entry.title}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{
                                once: true,
                                margin: "-60px",
                            }}
                            transition={{
                                duration: 0.5,
                                ease: "easeOut",
                            }}
                            style={{
                                marginBottom:
                                    index < research.length - 1
                                        ? "80px"
                                        : 0,
                            }}
                        >
                            <div
                                aria-hidden="true"
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "12px",
                                    marginBottom: "28px",
                                }}
                            >
                                <div
                                    style={{
                                        flex: 1,
                                        height: "0.5px",
                                        backgroundColor: line.card,
                                    }}
                                />
                            </div>

                            <PosterImage entry={entry} />

                            <div
                                style={{
                                    marginBottom: "28px",
                                    color: color.inkSecondary,
                                    fontFamily: font.body,
                                    fontSize: "13px",
                                }}
                            >
                                {entry.credit}
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "14px",
                                }}
                            >
                                <h2
                                    style={{
                                        ...text.heading,
                                        margin: 0,
                                        color: color.ink,
                                        fontSize:
                                            "clamp(24px, 3vw, 30px)",
                                        lineHeight: 1.2,
                                    }}
                                >
                                    {entry.title}
                                </h2>

                                <SectionLabel>
                                    {entry.institution}
                                </SectionLabel>

                                <p
                                    style={{
                                        margin: 0,
                                        ...text.body,
                                        color: color.inkSecondary,
                                    }}
                                >
                                    {entry.tagline}
                                </p>

                                <p
                                    style={{
                                        margin: 0,
                                        color: color.inkSecondary,
                                        fontFamily: font.body,
                                        fontSize: "14px",
                                    }}
                                >
                                    {entry.meta.join(", ")}
                                </p>

                                <div
                                    aria-hidden="true"
                                    style={{
                                        height: "0.5px",
                                        backgroundColor: line.tile,
                                    }}
                                />

                                <p
                                    style={{
                                        margin: 0,
                                        ...text.body,
                                        color: color.inkSecondary,
                                    }}
                                >
                                    {entry.abstract}
                                </p>

                                <div
                                    aria-label="Research methods and technologies"
                                    style={{
                                        display: "flex",
                                        flexWrap: "wrap",
                                        gap: "6px",
                                        marginTop: "4px",
                                    }}
                                >
                                    {entry.stack.map((tag) => (
                                        <Pill key={tag}>{tag}</Pill>
                                    ))}
                                </div>

                                {entry.link && (
                                    <PillLink href={entry.link.href} external>
                                        {entry.link.label}
                                    </PillLink>
                                )}
                            </div>
                        </motion.article>
                    ))}
            </Page>
        </motion.div>
    );
}
