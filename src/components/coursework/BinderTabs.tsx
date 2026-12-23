"use client";

import type { CSSProperties } from "react";

import { type SemesterTabsProps, TINT, tabProps } from "@/components/coursework/semester";
import { hoverSwap } from "@/lib/hover";
import { alpha, color, hairline, line, radius, size, text, transition } from "@/lib/theme";

const TAB_WIDTH = 32;
const TAB_HEIGHT = 100;
const TAB_OVERLAP = 20;

const verticalLabel: CSSProperties = {
    color: color.ink,
    writingMode: "vertical-rl",
    textOrientation: "mixed",
    transform: "rotate(180deg)",
    whiteSpace: "nowrap",
    transition: transition("opacity", "fade"),
};

export default function BinderTabs(props: SemesterTabsProps) {
    const { entries, activeId } = props;

    return (
        <div
            role="tablist"
            aria-label="Semesters"
            aria-orientation="vertical"
            style={{
                position: "absolute",
                top: "24px",
                right: `-${TAB_WIDTH + 1}px`,
                display: "flex",
                flexDirection: "column",
                zIndex: 10,
            }}
        >
            {entries.map((sem, idx) => {
                const isActive = sem.id === activeId;
                const edge = hairline(isActive ? sem.darkColor : line.tile);
                const rest = alpha(sem.color, TINT.rest);

                return (
                    <button
                        key={sem.id}
                        {...tabProps(props, sem)}
                        style={{
                            position: "relative",
                            zIndex: isActive ? 20 : entries.length - idx,
                            marginTop: idx === 0 ? 0 : `-${TAB_OVERLAP}px`,
                            width: `${TAB_WIDTH}px`,
                            height: `${TAB_HEIGHT}px`,
                            backgroundColor: isActive ? sem.color : rest,
                            border: "none",
                            borderTop: edge,
                            borderRight: edge,
                            borderBottom: edge,
                            borderRadius: `0 ${radius.card} ${radius.card} 0`,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: transition(["background-color", "border-color", "box-shadow"]),
                            boxShadow: isActive
                                ? `2px 0 10px ${alpha(sem.color, TINT.margin)}`
                                : "1px 0 4px rgba(28,25,23,.06)",
                        }}
                        {...(isActive
                            ? {}
                            : hoverSwap(
                                  { backgroundColor: alpha(sem.color, TINT.hover) },
                                  { backgroundColor: rest },
                              ))}
                    >
                        <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <span style={{ ...verticalLabel, ...text.caption, position: "absolute", opacity: isActive ? 0 : 1 }}>
                                {sem.label}
                            </span>
                            <span aria-hidden="true" style={{ ...verticalLabel, ...text.heading, fontSize: size.label, opacity: isActive ? 1 : 0 }}>
                                {sem.label}
                            </span>
                        </span>
                    </button>
                );
            })}
        </div>
    );
}