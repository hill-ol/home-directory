"use client";

import { motion } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";

export default function FadeIn({
    as = "div",
    style,
    children,
}: {
    as?: "div" | "main";
    style?: CSSProperties;
    children: ReactNode;
}) {
    const Component = as === "main" ? motion.main : motion.div;

    return (
        <Component
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            style={style}
        >
            {children}
        </Component>
    );
}
