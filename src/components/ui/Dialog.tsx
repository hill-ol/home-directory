"use client";

import { motion } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";
import { layer, shade } from "@/lib/theme";

type Level = "overlay" | "dialog";

export function Backdrop({
    tone = "light",
    blur = false,
    level = "dialog",
    duration = 0.2,
    exitDuration = duration,
    onClick,
}: {
    tone?: keyof typeof shade;
    blur?: boolean;
    level?: Level;
    duration?: number;
    exitDuration?: number;
    onClick?: () => void;
}) {
    return (
        <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration } }}
            exit={{ opacity: 0, transition: { duration: exitDuration } }}
            onClick={onClick}
            style={{
                position: "fixed",
                inset: 0,
                zIndex: layer[level],
                backgroundColor: shade[tone],
                ...(blur && { backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }),
            }}
        />
    );
}

export function DialogLayer({
    level = "dialog",
    style,
    children,
}: {
    level?: Level;
    style?: CSSProperties;
    children: ReactNode;
}) {
    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                zIndex: layer[level] + 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
                ...style,
            }}
        >
            {children}
        </div>
    );
}
