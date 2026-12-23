"use client";

import { type SemesterTabsProps, tabProps } from "@/components/coursework/semester";
import { color, font, hairline, line, radius, size, text, transition } from "@/lib/theme";

export default function SemesterPills(props: SemesterTabsProps) {
    return (
        <div
            role="tablist"
            aria-label="Semesters"
            className="pill-scroll"
            style={{ display: "flex", gap: "8px", overflowX: "auto", marginBottom: "20px", paddingBottom: "8px" }}
        >
            {props.entries.map((entry) => {
                const isActive = entry.id === props.activeId;
                return (
                    <button
                        key={entry.id}
                        {...tabProps(props, entry)}
                        style={{
                            flexShrink: 0,
                            padding: "6px 14px",
                            borderRadius: radius.pill,
                            border: hairline(isActive ? entry.darkColor : line.card),
                            backgroundColor: isActive ? entry.color : "transparent",
                            ...(isActive ? text.heading : { fontFamily: font.body }),
                            fontSize: size.label,
                            color: isActive ? color.ink : color.inkSecondary,
                            cursor: "pointer",
                            transition: transition(["background-color", "border-color", "color"]),
                            whiteSpace: "nowrap",
                        }}
                    >
                        {entry.label}
                    </button>
                );
            })}
        </div>
    );
}
