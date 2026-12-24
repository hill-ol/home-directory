"use client";

import { motion } from "framer-motion";
import type { CSSProperties } from "react";

import { type CourseworkVariant, TINT } from "@/components/coursework/semester";
import type { Semester } from "@/lib/content/schemas";
import { accent, alpha, color, line, text } from "@/lib/theme";

// Every block is a whole multiple of this, so text sits on the rules.
const LINE_HEIGHT = 28;

const variants = {
    mobile: {
        marginLeft: "36px",
        contentPadding: `0 20px ${LINE_HEIGHT}px 48px`,
        labelSize: "18px",
        labelGap: "8px",
        vibeText: text.caption,
        courseText: text.label,
        stagger: 0.06,
        duration: 0.2,
    },
    desktop: {
        marginLeft: "40px",
        contentPadding: `0 32px ${LINE_HEIGHT * 2}px 52px`,
        labelSize: "22px",
        labelGap: "10px",
        vibeText: text.label,
        courseText: text.meta,
        stagger: 0.07,
        duration: 0.22,
    },
} satisfies Record<CourseworkVariant, object>;

const row: CSSProperties = {
    minHeight: `${LINE_HEIGHT}px`,
    lineHeight: `${LINE_HEIGHT}px`,
};

const spacer = <div style={{ height: `${LINE_HEIGHT}px` }} />;

export default function SemesterPage({
    semester,
    variant,
}: {
    semester: Semester;
    variant: CourseworkVariant;
}) {
    const v = variants[variant];

    return (
        <div style={{ position: "relative", minHeight: "100%", padding: v.contentPadding }}>
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage: `repeating-linear-gradient(transparent, transparent ${LINE_HEIGHT - 1}px, ${line.divider} ${LINE_HEIGHT - 1}px, ${line.divider} ${LINE_HEIGHT}px)`,
                    backgroundSize: `100% ${LINE_HEIGHT}px`,
                    pointerEvents: "none",
                }}
            />
            <div
                style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: v.marginLeft,
                    width: "1px",
                    backgroundColor: alpha(accent[semester.accent].fill, TINT.margin),
                    pointerEvents: "none",
                }}
            />
            <div style={{ position: "relative" }}>
                <div style={{ ...row, paddingTop: `${LINE_HEIGHT}px` }}>
                    <span style={{ ...text.heading, fontSize: v.labelSize, marginRight: v.labelGap, color: color.ink }}>
                        {semester.label}
                    </span>
                    <span style={{ ...v.vibeText, color: color.inkSecondary }}>
                        {semester.vibe}, {semester.location}
                    </span>
                </div>
                {spacer}
                {semester.courses.map((course, index) => (
                    <motion.div
                        key={course.name}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * v.stagger, duration: v.duration }}
                    >
                        <div style={{ ...row, ...v.courseText, color: color.ink }}>
                            {course.name}
                        </div>
                        <div style={{ ...row, ...text.label, color: color.inkSecondary }}>
                            {course.note}
                        </div>
                        {spacer}
                    </motion.div>
                ))}
                <div style={{ ...row, borderTop: `0.5px dashed ${line.card}` }}>
                    <span style={{ ...text.label, color: color.inkSecondary }}>
                        {semester.courses.length} {semester.courses.length === 1 ? "course" : "courses"}
                    </span>
                </div>
            </div>
        </div>
    );
}