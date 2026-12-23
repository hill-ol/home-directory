"use client";

import { motion } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";

export default function Reveal({
    as = "div",
    delay = 0,
    style,
    children,
}: {
    as?: "div" | "article";
    delay?: number;
    style?: CSSProperties;
    children: ReactNode;
}) {
    const Component = as === "article" ? motion.article : motion.div;

    return (
        <Component
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -60px 0px" }}
            transition={{ delay, duration: 0.35, ease: "easeOut" }}
            style={style}
        >
            {children}
        </Component>
    );
}
