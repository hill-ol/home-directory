"use client";

import { MagnifyingGlassPlus, X } from "@phosphor-icons/react/ssr";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import {
    type CSSProperties,
    type MouseEvent as ReactMouseEvent,
    useCallback,
    useRef,
    useState,
} from "react";

import IconButton from "@/components/ui/IconButton";
import type { ResearchEntry } from "@/lib/content/schemas";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { color, hairline, line, media, radius, shade, surface, text } from "@/lib/theme";

function ClosePosterButton({
    onClose,
}: {
    onClose: () => void;
}) {
    return (
        <IconButton
            icon={X}
            label="Close poster viewer"
            onClick={(event) => {
                event.stopPropagation();
                onClose();
            }}
            iconSize={20}
            style={{ position: "absolute", top: "14px", right: "14px", zIndex: 4 }}
        />
    );
}

const DESKTOP_WIDTH = "min(92vw, 1100px)";

const mobileDialog: CSSProperties = {
    position: "fixed",
    inset: 0,
    zIndex: 201,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
};

const desktopDialog: CSSProperties = {
    position: "fixed",
    top: "50vh",
    left: "50vw",
    zIndex: 201,
    width: DESKTOP_WIDTH,
    aspectRatio: "16 / 9",
    marginTop: `calc(${DESKTOP_WIDTH} * -9 / 32)`,
    marginLeft: `calc(${DESKTOP_WIDTH} * -1 / 2)`,
    overflow: "hidden",
    cursor: "zoom-out",
    backgroundColor: color.surfaceSunken,
    borderRadius: radius.card,
    boxShadow: "0 32px 80px rgba(28,25,23,0.6)",
};

const mobileHint: CSSProperties = {
    bottom: "40px",
    left: "50%",
    padding: "6px 16px",
    ...text.label,
    transform: "translateX(-50%)",
};

const desktopHint: CSSProperties = {
    top: "14px",
    right: "54px",
    zIndex: 3,
    padding: "4px 12px",
    ...text.caption,
};

export default function PosterImage({
    entry,
}: {
    entry: ResearchEntry;
}) {
    const [hovered, setHovered] = useState(false);
    const [zoomed, setZoomed] = useState(false);
    const [zoomPosition, setZoomPosition] = useState({
        x: 50,
        y: 50,
    });

    const dialogRef = useRef<HTMLDivElement>(null);
    const isMobile = useMediaQuery(media.belowMd);

    const closeZoom = useCallback(() => {
        setZoomed(false);
    }, []);

    useDialogA11y({
        open: zoomed,
        onClose: closeZoom,
        dialogRef,
    });

    const handleMouseMove = (
        event: ReactMouseEvent<HTMLDivElement>,
    ) => {
        const bounds =
            event.currentTarget.getBoundingClientRect();

        const x =
            ((event.clientX - bounds.left) / bounds.width) *
            100;

        const y =
            ((event.clientY - bounds.top) / bounds.height) *
            100;

        setZoomPosition({ x, y });
    };

    const posterAlt = `${entry.title} research poster`;
    const dialogScale = isMobile ? 0.96 : 0.94;

    return (
        <>
            {/*
             * A semantic button provides Enter and Space keyboard support
             * automatically. Reset its native styles so it still looks like
             * the original poster card.
             */}
            <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`Open ${entry.title} poster`}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                onFocus={() => setHovered(true)}
                onBlur={() => setHovered(false)}
                onClick={() => setZoomed(true)}
                style={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "16 / 9",
                    display: "block",
                    marginBottom: "10px",
                    padding: 0,
                    cursor: "zoom-in",
                    background: "none",
                    border: "none",
                    borderRadius: radius.card,
                    transform: hovered
                        ? "scale(1.02)"
                        : "scale(1)",
                    transition: "transform 0.3s ease",
                }}
            >
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        overflow: "hidden",
                        backgroundColor: color.surfaceSunken,
                        border: hairline(line.card),
                        borderRadius: radius.card,
                    }}
                >
                    <Image
                        src={entry.poster}
                        alt={posterAlt}
                        fill
                        sizes="(max-width: 900px) 100vw, 900px"
                        style={{
                            objectFit: "contain",
                            pointerEvents: "none",
                        }}
                    />
                </div>

                {/* Desktop zoom prompt */}
                <div
                    aria-hidden="true"
                    className="hidden md:flex"
                    style={{
                        position: "absolute",
                        right: "12px",
                        bottom: "12px",
                        zIndex: 3,
                        alignItems: "center",
                        gap: "5px",
                        padding: "5px 10px",
                        pointerEvents: "none",
                        backgroundColor:
                            surface.bar,
                        backdropFilter: "blur(8px)",
                        border: hairline(line.card),
                        borderRadius: radius.pill,
                        opacity: hovered ? 1 : 0,
                        transform: hovered
                            ? "translateY(0)"
                            : "translateY(4px)",
                        transition:
                            "opacity 0.15s ease, transform 0.15s ease",
                    }}
                >
                    <MagnifyingGlassPlus aria-hidden="true" size={11} color={color.inkMuted} weight="regular" />

                    <span
                        style={{
                            color: color.inkSecondary,
                            ...text.caption,
                            whiteSpace: "nowrap",
                        }}
                    >
                        click to zoom
                    </span>
                </div>

                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        top: "12px",
                        right: "12px",
                        zIndex: 2,
                        padding: "3px 8px",
                        color: color.pinkText,
                        backgroundColor: color.pink,
                        borderRadius: radius.small,
                        ...text.caption,
                    }}
                >
                    {entry.posterLabel}
                </div>

                {entry.award && (
                    <div
                        aria-hidden="true"
                        style={{
                            position: "absolute",
                            bottom: "12px",
                            left: "12px",
                            zIndex: 2,
                            padding: "3px 10px",
                            color: "#633806",
                            backgroundColor: "#FAC775",
                            borderRadius: radius.small,
                            ...text.caption,
                        }}
                    >
                        {entry.award}
                    </div>
                )}
            </button>

            <AnimatePresence>
                {zoomed && (
                    <>
                        <motion.div
                            key="poster-backdrop"
                            aria-hidden="true"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={closeZoom}
                            style={{
                                position: "fixed",
                                inset: 0,
                                zIndex: 200,
                                backgroundColor:
                                    shade.heavy,
                                backdropFilter: "blur(10px)",
                                WebkitBackdropFilter:
                                    "blur(10px)",
                            }}
                        />

                        <motion.div
                            ref={dialogRef}
                            key={isMobile ? "poster-mobile-dialog" : "poster-desktop-dialog"}
                            role="dialog"
                            aria-modal="true"
                            aria-label={`${entry.title} poster viewer`}
                            tabIndex={-1}
                            initial={{ opacity: 0, scale: dialogScale }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: dialogScale }}
                            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                            onMouseMove={isMobile ? undefined : handleMouseMove}
                            onClick={closeZoom}
                            style={isMobile ? mobileDialog : desktopDialog}
                        >
                            <ClosePosterButton onClose={closeZoom} />

                            {isMobile ? (
                                <div
                                    style={{
                                        width: "100%",
                                        overflow: "hidden",
                                        backgroundColor: color.surfaceSunken,
                                        borderRadius: radius.card,
                                        boxShadow: "0 16px 48px rgba(28,25,23,0.5)",
                                    }}
                                >
                                    <Image
                                        src={entry.poster}
                                        alt={posterAlt}
                                        width={entry.posterWidth}
                                        height={entry.posterHeight}
                                        sizes="calc(100vw - 48px)"
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            height: "auto",
                                            pointerEvents: "none",
                                            userSelect: "none",
                                        }}
                                    />
                                </div>
                            ) : (
                                <Image
                                    src={entry.poster}
                                    alt={posterAlt}
                                    width={entry.posterWidth}
                                    height={entry.posterHeight}
                                    sizes="230vw"
                                    style={{
                                        position: "absolute",
                                        top: `${-zoomPosition.y * 1.5}%`,
                                        left: `${-zoomPosition.x * 1.5}%`,
                                        width: "250%",
                                        maxWidth: "none",
                                        height: "250%",
                                        objectFit: "contain",
                                        pointerEvents: "none",
                                        userSelect: "none",
                                    }}
                                />
                            )}

                            <div
                                aria-hidden="true"
                                style={{
                                    position: "absolute",
                                    color: color.inkSecondary,
                                    backgroundColor: surface.panel,
                                    borderRadius: radius.pill,
                                    pointerEvents: "none",
                                    whiteSpace: "nowrap",
                                    ...(isMobile ? mobileHint : desktopHint),
                                }}
                            >
                                {isMobile ? "tap to close" : "move to pan, click to close"}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
