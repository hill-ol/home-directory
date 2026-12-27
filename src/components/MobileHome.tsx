"use client";

import { motion } from "framer-motion";

import FolderIcon from "@/components/desktop/FolderIcon";
import Hero from "@/components/desktop/Hero";
import HoverLabel from "@/components/desktop/HoverLabel";
import IconTile from "@/components/desktop/IconTile";
import OrgTile from "@/components/desktop/OrgTile";
import ResumeIcon from "@/components/desktop/ResumeIcon";
import SectionLabel from "@/components/ui/SectionLabel";
import StackGlyph from "@/components/glyphs/StackGlyph";
import { type SiteContent, useContent } from "@/components/providers/ContentProvider";
import { useEntrance } from "@/components/desktop/HomeEntrance";
import { ENTER } from "@/lib/entrance";
import { color } from "@/lib/theme";
import { ICON_HOVER, ICON_SIZE } from "@/lib/desktop-layout";
import { useCanvasIcon } from "@/components/desktop/useCanvasIcon";

type StackMark = Pick<SiteContent["stack"][number], "path" | "hex" | "label">;

function MobileStackIcon({ path, hex, label }: StackMark) {
    const { hovered: active, hover, style } = useCanvasIcon(undefined);
    return (
        <motion.div style={{ ...style, gap: "4px" }} whileTap={{ scale: 0.92 }} {...hover}>
            <motion.div
                animate={{ scale: active ? ICON_HOVER.tile : 1 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
            >
                <IconTile active={active} accent={hex}>
                    <StackGlyph path={path} hex={hex} size={ICON_SIZE.mark} active={active}/>
                </IconTile>
            </motion.div>
            <HoverLabel active={active}>{label}</HoverLabel>
        </motion.div>
    );
}

interface Props {
    onFolderClick: (slug: string, rect: DOMRect) => void;
    activeSlug?: string;
}

export default function MobileHome({ onFolderClick, activeSlug }: Props) {
    const { orgs, projects, stack } = useContent();
    const projectsEnter = useEntrance(ENTER.icons);
    const stackEnter = useEntrance(ENTER.stack);
    const orgsEnter = useEntrance(ENTER.orgs);
    return (
        <main style={{
            minHeight: "100vh",
            backgroundColor: color.cream,
            paddingTop: "72px",
            paddingBottom: "96px",
        }}>
            <div style={{ padding: "0 24px", display: "flex", flexDirection: "column", gap: "40px" }}>

                <Hero variant="mobile" />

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
                                active={project.slug === activeSlug}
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