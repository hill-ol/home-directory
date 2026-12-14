"use client";

import { motion } from "framer-motion";
import { useState } from "react";

import FolderIcon from "@/components/FolderIcon";
import HoverLabel from "@/components/HoverLabel";
import IconTile from "@/components/IconTile";
import OrgTile from "@/components/OrgTile";
import ResumeIcon from "@/components/ResumeIcon";
import SectionLabel from "@/components/SectionLabel";
import StackGlyph from "@/components/glyphs/StackGlyph";
import { useContent } from "@/components/ContentProvider";
import { useEntrance } from "@/components/HomeEntrance";
import { ENTER } from "@/lib/entrance";
import { color, font } from "@/lib/theme";

function MobileStackIcon({ path, hex, label }: { path: string; hex: string; label: string }) {
    const [active, setActive] = useState(false);
    return (
        <motion.div
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}
            whileTap={{ scale: 0.92 }}
            onPointerEnter={() => setActive(true)}
            onPointerLeave={() => setActive(false)}
        >
            <motion.div
                animate={{ scale: active ? 1.1 : 1 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
            >
                <IconTile active={active} accent={`#${hex}`}>
                    <StackGlyph path={path} hex={hex} active={active}/>
                </IconTile>
            </motion.div>
            <HoverLabel active={active} size="9px">{label}</HoverLabel>
        </motion.div>
    );
}

interface Props {
    onFolderClick: (slug: string, rect: DOMRect) => void;
}

export default function MobileHome({ onFolderClick }: Props) {
    const { bio, intro, orgs, projects, stack } = useContent();
    const nameEnter = useEntrance(ENTER.name);
    const introEnter = useEntrance(ENTER.intro);
    const projectsEnter = useEntrance(ENTER.icons);
    const stackEnter = useEntrance(ENTER.icons + 0.15);
    const orgsEnter = useEntrance(ENTER.icons + 0.3);
    return (
        <main style={{
            minHeight: "100vh",
            backgroundColor: color.cream,
            paddingTop: "72px",
            paddingBottom: "96px",
        }}>
            <div style={{ padding: "0 24px", display: "flex", flexDirection: "column", gap: "40px" }}>

                {/* Hero: name + bio */}
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "24px",
                    paddingTop: "16px",
                }}>
                    {/* Name + bio */}
                    <div style={{ textAlign: "center" }}>
                        <h1 className={nameEnter.className} style={{
                            fontFamily: font.display,
                            fontSize: "42px",
                            fontWeight: 400,
                            color: color.ink,
                            lineHeight: 1.0,
                            letterSpacing: "-0.02em",
                            margin: "0 0 10px 0",
                            ...nameEnter.style,
                        }}>{bio.name}</h1>
                        <p className={introEnter.className} style={{
                            fontFamily: font.body,
                            fontSize: "13px",
                            fontWeight: 300,
                            color: color.inkSecondary,
                            lineHeight: 1.7,
                            margin: 0,
                            maxWidth: "280px",
                            ...introEnter.style,
                        }}>
                            {intro}
                        </p>
                    </div>
                </div>

                {/* Projects */}
                <div {...projectsEnter}>
                    <SectionLabel style={{ marginBottom: "16px" }}>projects</SectionLabel>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "20px" }}>
                        {projects.map(project => (
                            <FolderIcon
                                key={project.slug}
                                label={project.filename}
                                slug={project.slug}
                                variant="mobile"
                                onClick={onFolderClick}
                            />
                        ))}

                        <ResumeIcon variant="mobile" />
                    </div>
                </div>

                {/* Stack */}
                <div {...stackEnter}>
                    <SectionLabel style={{ marginBottom: "16px" }}>stack</SectionLabel>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px" }}>
                        {stack.map(({ path, hex, label }) => (
                            <MobileStackIcon key={label} path={path} hex={hex} label={label} />
                        ))}
                    </div>
                </div>

                {/* Orgs */}
                <div {...orgsEnter}>
                    <SectionLabel style={{ marginBottom: "16px" }}>experience</SectionLabel>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px" }}>
                        {orgs.map(org => (
                            <OrgTile key={org.label} label={org.label} src={org.src} variant="mobile" />
                        ))}
                    </div>
                </div>

            </div>
        </main>
    );
}