"use client";

import { motion } from "framer-motion";

import FolderGlyph from "@/components/glyphs/FolderGlyph";
import PillLink from "@/components/ui/PillLink";
import { color, font, onAccent, text } from "@/lib/theme";
import FadeIn from "@/components/ui/FadeIn";
import { ICON_SIZE } from "@/lib/desktop-layout";

export default function NotFound() {
    return (
        <FadeIn
            as="main"
            style={{
                minHeight: "100vh",
                backgroundColor: color.cream,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "24px",
                textAlign: "center",
            }}
        >
            <motion.div
                initial={{ rotate: -4, scale: 0.9 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
                style={{ marginBottom: "32px" }}
            >
                <FolderGlyph width={ICON_SIZE.folder.width}>
                    <text
                        x="48"
                        y="56"
                        textAnchor="middle"
                        fontFamily={font.display}
                        fontSize="28"
                        fill={onAccent.muted}
                    >?</text>
                </FolderGlyph>
            </motion.div>

            <h1 style={{
                ...text.h1,
                color: color.ink,
                lineHeight: 1.1,
                margin: "0 0 16px 0",
            }}>this file doesn&apos;t exist</h1>

            <p style={{
                ...text.body,
                color: color.inkSecondary,
                margin: "0 0 40px 0", maxWidth: "380px",
            }}>
                Error 404. Looks like this folder was moved, renamed,
                or never existed in the first place.
            </p>

            <PillLink href="/" size="md" back>back to desktop</PillLink>
        </FadeIn>
    );
}
