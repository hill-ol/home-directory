"use client";

import { X } from "@phosphor-icons/react/ssr";
import { AnimatePresence, motion } from "framer-motion";
import { useId, useRef } from "react";
import { Backdrop, DialogLayer } from "@/components/ui/Dialog";
import IconButton from "@/components/ui/IconButton";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import { color, hairline, line, radius, shadow, text } from "@/lib/theme";

export default function Modal({
    open,
    onClose,
    title,
    closeLabel,
    children,
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    closeLabel: string;
    children: React.ReactNode;
}) {
    const dialogRef = useRef<HTMLDivElement>(null);
    const titleId = useId();

    useDialogA11y({ open, onClose, dialogRef });

    return (
        <AnimatePresence>
            {open && (
                <>
                    <Backdrop key="modal-backdrop" tone="heavy" blur />

                    <DialogLayer key="modal-layer" style={{ padding: "16px" }}>
                        <motion.div
                            ref={dialogRef}
                            key="modal-panel"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby={titleId}
                            tabIndex={-1}
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                            style={{
                                position: "relative",
                                pointerEvents: "auto",
                                width: "min(760px, 100%)",
                                maxHeight: "86vh",
                                display: "flex",
                                flexDirection: "column",
                                overflow: "hidden",
                                backgroundColor: color.card,
                                border: hairline(line.card),
                                borderRadius: radius.small,
                                boxShadow: shadow.dialog,
                            }}
                        >
                            <IconButton
                                icon={X}
                                label={closeLabel}
                                onClick={onClose}
                                style={{ position: "absolute", top: "14px", right: "14px", zIndex: 4 }}
                            />

                            <div style={{
                                padding: "28px",
                                overflowY: "auto",
                                overscrollBehavior: "contain",
                                display: "flex",
                                flexDirection: "column",
                                gap: "16px",
                            }}>
                                <h2 id={titleId} style={{
                                    ...text.h2,
                                    color: color.ink,
                                    margin: 0,
                                }}>{title}</h2>

                                {children}
                            </div>
                        </motion.div>
                    </DialogLayer>
                </>
            )}
        </AnimatePresence>
    );
}