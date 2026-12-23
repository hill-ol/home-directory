"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { CSSProperties } from "react";

import CourseworkCover from "@/components/coursework/CourseworkCover";
import SemesterPage from "@/components/coursework/SemesterPage";
import { type CourseworkVariant, panelId, tabId } from "@/components/coursework/semester";
import type { Semester } from "@/lib/content/schemas";
import { color, hairline, line, radius } from "@/lib/theme";

const frame: Record<CourseworkVariant, CSSProperties> = {
    mobile: {
        position: "relative",
        overflow: "hidden",
        backgroundColor: color.card,
        border: hairline(line.card),
        borderRadius: radius.card,
    },
    desktop: {
        position: "absolute",
        inset: 0,
        overflowY: "auto",
    },
};

const pageVariants = {
    enter: (d: number) => ({ x: d > 0 ? 48 : -48, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -48 : 48, opacity: 0 }),
};

export default function SemesterSwitch({
    active,
    activeId,
    direction,
    variant,
}: {
    active: Semester | null;
    activeId: string;
    direction: number;
    variant: CourseworkVariant;
}) {
    const panel = {
        role: "tabpanel",
        id: panelId(variant),
        "aria-labelledby": tabId(variant, activeId),
        tabIndex: 0,
        style: frame[variant],
    };

    return (
        <AnimatePresence mode="wait" custom={direction}>
            {active === null ? (
                <motion.div
                    key="cover"
                    {...panel}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                >
                    <CourseworkCover variant={variant} />
                </motion.div>
            ) : (
                <motion.div
                    key={active.id}
                    {...panel}
                    custom={direction}
                    variants={pageVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.28, ease: "easeOut" }}
                >
                    <SemesterPage semester={active} variant={variant} />
                </motion.div>
            )}
        </AnimatePresence>
    );
}
