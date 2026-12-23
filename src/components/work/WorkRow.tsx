"use client";

import Pill from "@/components/ui/Pill";
import type { Project } from "@/lib/content/schemas";
import { applyStyle } from "@/lib/hover";
import { color, hairline, line, text, transition } from "@/lib/theme";

function slide(x: number, filename: string, title: string) {
    const row = applyStyle<HTMLDivElement>({ transform: `translateX(${x}px)` });
    const name = applyStyle<HTMLDivElement>({ color: filename }, "[data-part=filename]");
    const heading = applyStyle<HTMLDivElement>({ color: title }, "[data-part=title]");
    return (event: React.MouseEvent<HTMLDivElement>) => {
        row(event);
        name(event);
        heading(event);
    };
}

const hover = {
    onMouseEnter: slide(10, color.ink, color.pinkText),
    onMouseLeave: slide(0, color.pinkText, color.ink),
};

export default function WorkRow({
    project,
    variant = "read",
    children,
}: {
    project: Project;
    variant?: "read" | "edit";
    children?: React.ReactNode;
}) {
    return (
        <div
            {...(variant === "read" && hover)}
            className="md:grid-cols-[1fr_auto]"
            style={{
                display: "grid",
                gap: "10px 16px",
                alignItems: "start",
                padding: "24px 0",
                borderBottom: hairline(line.tile),
                transition: transition("transform"),
            }}
        >
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                    <span data-part="filename" style={{ ...text.label, color: color.pinkText, transition: transition("color") }}>
                        {project.filename}
                    </span>
                    <span style={{ ...text.label, color: color.inkSecondary }}>{project.period}</span>
                </div>

                <h2 data-part="title" style={{ ...text.h2, color: color.ink, margin: 0, transition: transition("color") }}>
                    {project.title}
                </h2>

                <p style={{ ...text.body, color: color.inkSecondary, margin: 0 }}>{project.tagline}</p>

                {children}
            </div>

            <div className="md:justify-end md:max-w-[200px]" style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                {project.stack.slice(0, 3).map((s) => (
                    <Pill key={s}>{s}</Pill>
                ))}
            </div>
        </div>
    );
}