"use client";

import Image from "next/image";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { CaretLeft, CaretRight } from "@phosphor-icons/react/ssr";
import { useId } from "react";

import { buttonReset } from "@/lib/styles";
import { wrap } from "@/lib/wrap";
import IconButton from "@/components/ui/IconButton";
import type { GalleryState } from "@/hooks/useGallery";
import type { Image as GalleryImage } from "@/lib/content/schemas";
import { color, media, radius, text } from "@/lib/theme";

const THUMB = "48px";
const CAPTION_HEIGHT = "39px";
const SLIDE_DISTANCE = 90;
const SWIPE_DISTANCE = 60;
const SWIPE_VELOCITY = 500;
const SPRING = { type: "spring", stiffness: 320, damping: 34 } as const;

const slide = {
    enter: (dir: number) => ({ x: dir * SLIDE_DISTANCE, opacity: 0, scale: 0.97 }),
    center: { x: 0, opacity: 1, scale: 1 },
    exit: (dir: number) => ({ x: dir * -SLIDE_DISTANCE, opacity: 0, scale: 0.97 }),
};

const arrowPlace = { position: "absolute", top: "50%", marginTop: "-16px", zIndex: 1 } as const;

export default function Gallery({
    images,
    state: { index, direction, step: onStep, select: onSelect },
    height = "min(400px, 48vh)",
    sizes = `${media.md} 440px, 90vw`,
}: {
    images: GalleryImage[];
    state: GalleryState;
    height?: string;
    sizes?: string;
}) {
    const ringId = useId();
    const current = images[index];
    const many = images.length > 1;
    const neighbours = many
        ? [images[wrap(index + 1, images.length)], images[wrap(index - 1, images.length)]]
        : [];

    const handleDragEnd = (_: unknown, { offset, velocity }: PanInfo) => {
        if (offset.x < -SWIPE_DISTANCE || velocity.x < -SWIPE_VELOCITY) onStep(1);
        else if (offset.x > SWIPE_DISTANCE || velocity.x > SWIPE_VELOCITY) onStep(-1);
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ position: "relative", height, overflow: "hidden" }}>
                <AnimatePresence initial={false} custom={direction}>
                    <motion.div
                        key={current.src}
                        custom={direction}
                        variants={slide}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ x: SPRING, scale: SPRING, opacity: { duration: 0.2 } }}
                        drag={many ? "x" : false}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.5}
                        onDragEnd={handleDragEnd}
                        style={{
                            position: "absolute",
                            inset: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: many ? "grab" : "default",
                            touchAction: "pan-y",
                        }}
                    >
                        <Image
                            src={current.src}
                            alt={current.alt}
                            width={current.width}
                            height={current.height}
                            sizes={sizes}
                            loading="eager"
                            fetchPriority="high"
                            draggable={false}
                            style={{
                                width: "auto",
                                height: "auto",
                                maxWidth: "100%",
                                maxHeight: height,
                                border: `6px solid ${color.card}`,
                                boxShadow: "0 2px 10px rgba(28,25,23,0.12)",
                                userSelect: "none",
                            }}
                        />
                    </motion.div>
                </AnimatePresence>

                {many && (
                    <>
                        <IconButton icon={CaretLeft} label="Previous image" onClick={() => onStep(-1)} outlined style={{ ...arrowPlace, left: 0 }} />
                        <IconButton icon={CaretRight} label="Next image" onClick={() => onStep(1)} outlined style={{ ...arrowPlace, right: 0 }} />
                    </>
                )}
            </div>

            <div aria-hidden="true" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
                {neighbours.map((image) => (
                    <Image key={image.src} src={image.src} alt="" width={image.width} height={image.height} sizes={sizes} loading="eager" />
                ))}
            </div>

            {images.some((image) => image.caption) && (
                <div style={{ minHeight: CAPTION_HEIGHT, display: "flex", justifyContent: "center" }}>
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.p
                            key={current.src}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.18 }}
                            style={{
                                ...text.meta,
                                color: color.inkSecondary,
                                textAlign: "center",
                                maxWidth: "90%",
                                margin: 0,
                            }}
                        >
                            {current.caption}
                        </motion.p>
                    </AnimatePresence>
                </div>
            )}

            {many && (
                <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
                    {images.map((image, i) => (
                        <button
                            key={image.src}
                            type="button"
                            onClick={() => onSelect(i)}
                            aria-label={`Image ${i + 1} of ${images.length}`}
                            aria-current={i === index}
                            style={{ ...buttonReset, position: "relative", width: THUMB, height: THUMB }}
                        >
                            <span style={{
                                position: "absolute",
                                inset: 0,
                                overflow: "hidden",
                                borderRadius: radius.small,
                                opacity: i === index ? 1 : 0.55,
                                transition: "opacity 0.25s ease",
                            }}>
                                <Image src={image.src} alt="" fill sizes={THUMB} style={{ objectFit: "cover" }} />
                            </span>
                            {i === index && (
                                <motion.span
                                    layoutId={ringId}
                                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                                    style={{
                                        position: "absolute",
                                        inset: "-4px",
                                        borderRadius: radius.small,
                                        border: `1.5px solid ${color.ink}`,
                                    }}
                                />
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}