"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import Pill from "@/components/ui/Pill";
import type { Project } from "@/lib/content/schemas";
import { color, font, hairline, line, size, text } from "@/lib/theme";

export default function WorkRow({
    project,
    variant = "read",
    children,
}: {
    project: Project;
    variant?: "read" | "edit";
    children?: React.ReactNode;
}) {
    const [hovered, setHovered] = useState(false);
    const isEdit = variant === "edit";
    const active = hovered && !isEdit;

    return (
        <motion.div
            onHoverStart={() => setHovered(true)}
            onHoverEnd={() => setHovered(false)}
            // A transform, not paddingLeft, so the hover slide never reflows.
            animate={{ x: active ? 10 : 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            style={{
                padding: "24px 0",
                borderBottom: hairline(line.tile),
                cursor: isEdit ? "default" : "pointer",
            }}
        >
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1 }}>

                    <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                        <motion.span
                            animate={{ color: active ? color.ink : color.pinkText }}
                            transition={{ duration: 0.2 }}
                            style={{
                                ...text.label,
                            }}
                        >{project.filename}</motion.span>
                        <span style={{
                            ...text.label, color: color.inkSecondary,
                        }}>{project.period}</span>
                    </div>

                    <motion.div
                        animate={{ color: active ? color.pink : color.ink }}
                        transition={{ duration: 0.2 }}
                        style={{
                            fontFamily: font.display,
                            fontSize: size.h2,
                            fontWeight: 400, lineHeight: 1.2, letterSpacing: "-0.01em",
                        }}
                    >{project.title}</motion.div>

                    <div style={{
                        ...text.body,
                        color: color.inkSecondary,
                    }}>{project.tagline}</div>

                    {children}

                    <div className="flex md:hidden" style={{ flexWrap: "wrap", gap: "4px", marginTop: "4px" }}>
                        {project.stack.slice(0, 3).map(s => (
                            <Pill key={s}>{s}</Pill>
                        ))}
                    </div>
                </div>

                <div className="hidden md:flex" style={{ flexWrap: "wrap", gap: "4px", justifyContent: "flex-end", maxWidth: "200px", flexShrink: 0 }}>
                    {project.stack.slice(0, 3).map(s => (
                        <Pill key={s}>{s}</Pill>
                    ))}
                </div>
            </div>
        </motion.div>
    );
}
