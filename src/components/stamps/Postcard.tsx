"use client";

import { animate, AnimatePresence, motion, usePresence, useReducedMotion } from "framer-motion";
import { X } from "@phosphor-icons/react/ssr";
import {
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type KeyboardEvent,
    type RefObject,
} from "react";

import Gallery from "@/components/stamps/Gallery";
import StampFace from "@/components/stamps/StampFace";
import { hideBackface, stampShadow } from "@/components/stamps/styles";
import IconButton from "@/components/ui/IconButton";
import PillLink from "@/components/ui/PillLink";
import type { Stamp } from "@/content/stamps";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import { color, font, hairline, line, shade, text } from "@/lib/theme";
import {placementOf} from "@/components/stamps/layout";

export type PostcardOrigin = { x: number; y: number; width: number; height: number };

const CARD_WIDTH = "min(780px, 94vw)";
const NARROW_WIDTH = "min(320px, 94vw)";
const CORNER_STAMP_WIDTH = 78;
const OPEN_PLACE = "translate(0px, 0px) rotate(0deg) scale(1, 1)";
const OPEN_FLIP = "rotateY(0deg)";
const SHUT_FLIP = "rotateY(180deg)";

const OPEN = {
    place: { duration: 0.8, ease: [0.5, 0, 0.15, 1] },
    flip: { duration: 0.55, ease: [0.45, 0, 0.2, 1] },
} as const;
const CLOSE = {
    place: { duration: 0.55, ease: [0.65, 0, 0.35, 1] },
    flip: { duration: 0.4, delay: 0.15, ease: [0.6, 0, 0.4, 1] },
} as const;
const REDUCED = { duration: 0.2 };

const rowStyle = {
    fontFamily: font.body,
    fontSize: "15px",
    lineHeight: 1.5,
    color: color.inkSecondary,
    borderBottom: hairline(line.card),
    padding: "8px 0",
    margin: 0,
} as const;

function shutPlace(card: HTMLElement, origin: PostcardOrigin | null, rotation: string): string {
    if (!origin) return "translate(0px, 0px) rotate(0deg) scale(0.2, 0.2)";
    const x = origin.x - window.innerWidth / 2;
    const y = origin.y - window.innerHeight / 2;
    const sx = origin.width / card.offsetWidth;
    const sy = origin.height / card.offsetHeight;
    return `translate(${x}px, ${y}px) rotate(${parseFloat(rotation)}deg) scale(${sx}, ${sy})`;
}

function Postmark({ stamp }: { stamp: Stamp }) {
    const ink = stamp.darkColor;
    return (
        <svg aria-hidden="true" width="96" height="64" viewBox="0 0 96 64" style={{ position: "absolute", left: "-80px", bottom: "-22px", opacity: 0.75 }}>
            {[22, 30, 38].map((y) => (
                <path key={y} d={`M0 ${y} q6 -4 12 0 t12 0 t12 0 t12 0`} stroke={ink} strokeWidth="1.2" fill="none" />
            ))}
            <circle cx="66" cy="32" r="27" stroke={ink} strokeWidth="1.5" fill="none" />
            <circle cx="66" cy="32" r="21" stroke={ink} strokeWidth="0.8" fill="none" />
            <text x="66" y="30" textAnchor="middle" fontFamily={font.body} fontSize="7" letterSpacing="0.08em" fill={ink}>
                {stamp.city.toUpperCase()}
            </text>
            <text x="66" y="40" textAnchor="middle" fontFamily={font.body} fontSize="5.5" fill={ink}>
                {stamp.season.split(" ").slice(-1)[0]}
            </text>
        </svg>
    );
}

function WritingSide({ stamp, titleId, index, total }: { stamp: Stamp; titleId: string; index: number; total: number }) {
    return (
        <div style={{ padding: "48px 24px 24px", display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <div style={{ position: "relative", transform: `rotate(${placementOf(stamp.city).rotation})` }}>
                    <StampFace stamp={stamp} active width={CORNER_STAMP_WIDTH} />
                    <Postmark stamp={stamp} />
                </div>
            </div>

            <h2 id={titleId} style={{ ...text.heading, fontSize: "36px", lineHeight: 1.1, color: color.ink, margin: 0 }}>
                Greetings from {stamp.city}
            </h2>

            <div>
                {[stamp.country, stamp.detail, stamp.season].map((row) => (
                    <p key={row} style={rowStyle}>{row}</p>
                ))}
                {stamp.note && <p style={{ ...rowStyle, color: color.ink }}>{stamp.note}</p>}
            </div>

            {stamp.link && (
                <PillLink href={stamp.link.href} external>
                    {stamp.link.label}
                </PillLink>
            )}

            {total > 1 && (
                <p aria-live="polite" style={{ fontFamily: font.body, fontSize: "13px", color: color.inkSecondary, margin: "auto 0 0" }}>
                    {index + 1} / {total}
                </p>
            )}
        </div>
    );
}

function PostcardLayer({
    stamp,
    origin,
    onClose,
    dialogRef,
}: {
    stamp: Stamp;
    origin: PostcardOrigin | null;
    onClose: () => void;
    dialogRef: RefObject<HTMLDivElement | null>;
}) {
    const titleId = useId();
    const ringId = useId();
    const [isPresent, safeToRemove] = usePresence();
    const reduce = useReducedMotion();
    const placeRef = useRef<HTMLDivElement>(null);
    const flipRef = useRef<HTMLDivElement>(null);
    const shut = useRef("");
    const [view, setView] = useState({ index: 0, direction: 1 });

    const photos = stamp.photos ?? [];
    const hasPhotos = photos.length > 0;

    const select = (index: number) =>
        setView((v) => ({ index, direction: index >= v.index ? 1 : -1 }));
    const step = (by: number) =>
        setView((v) => ({ index: (v.index + by + photos.length) % photos.length, direction: by }));

    const handleKeyDown = (event: KeyboardEvent) => {
        if (photos.length < 2) return;
        if (event.key === "ArrowRight") step(1);
        else if (event.key === "ArrowLeft") step(-1);
        else return;
        event.preventDefault();
    };

    useLayoutEffect(() => {
        const place = placeRef.current;
        const flip = flipRef.current;
        if (!place || !flip) return;
        if (reduce) {
            animate(place, { opacity: [0, 1] }, REDUCED);
            return;
        }
        shut.current = shutPlace(place, origin, placementOf(stamp.city).rotation);
        place.style.transform = shut.current;
        flip.style.transform = SHUT_FLIP;
        animate(place, { transform: [shut.current, OPEN_PLACE] }, OPEN.place);
        animate(flip, { transform: [SHUT_FLIP, OPEN_FLIP] }, OPEN.flip);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (isPresent) return;
        const place = placeRef.current;
        const flip = flipRef.current;
        if (!place || !flip) {
            safeToRemove?.();
            return;
        }
        const done = reduce
            ? animate(place, { opacity: 0 }, REDUCED)
            : Promise.all([
                animate(place, { transform: [OPEN_PLACE, shut.current] }, CLOSE.place),
                animate(flip, { transform: [OPEN_FLIP, SHUT_FLIP] }, CLOSE.flip),
            ]);
        done.then(() => safeToRemove?.());
    }, [isPresent, reduce, safeToRemove]);

    return (
        <>
            <motion.div
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.4 } }}
                transition={{ duration: 0.35 }}
                onClick={onClose}
                style={{ position: "fixed", inset: 0, zIndex: 200, backgroundColor: shade.light }}
            />

            <div style={{
                position: "fixed",
                inset: 0,
                zIndex: 201,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                perspective: "1600px",
                pointerEvents: "none",
            }}>
                <div
                    ref={placeRef}
                    style={{
                        position: "relative",
                        width: hasPhotos ? CARD_WIDTH : NARROW_WIDTH,
                        transformStyle: "preserve-3d",
                        pointerEvents: isPresent ? "auto" : "none",
                    }}
                >
                    <div ref={flipRef} style={{ position: "relative", transformStyle: "preserve-3d" }}>
                        <div
                            ref={dialogRef}
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby={titleId}
                            tabIndex={-1}
                            onKeyDown={handleKeyDown}
                            className={hasPhotos ? "grid md:grid-cols-[3fr_2fr]" : undefined}
                            style={{
                                ...hideBackface,
                                position: "relative",
                                maxHeight: "92vh",
                                overflowY: "auto",
                                backgroundColor: color.card,
                                borderRadius: "6px",
                                boxShadow: "0 24px 80px rgba(28,25,23,0.25), 0 4px 16px rgba(28,25,23,0.08)",
                            }}
                        >
                            <IconButton
                                icon={X}
                                label={`Close ${stamp.city} postcard`}
                                onClick={onClose}
                                size="sm"
                                outlined
                                style={{ position: "absolute", top: "10px", right: "10px", zIndex: 2 }}
                            />

                            {hasPhotos && (
                                <div style={{ backgroundColor: color.cream, padding: "20px", minWidth: 0 }}>
                                    <Gallery
                                        photos={photos}
                                        index={view.index}
                                        direction={view.direction}
                                        ringId={ringId}
                                        onStep={step}
                                        onSelect={select}
                                    />
                                </div>
                            )}

                            <WritingSide stamp={stamp} titleId={titleId} index={view.index} total={photos.length} />
                        </div>

                        <div aria-hidden="true" style={{
                            ...hideBackface,
                            position: "absolute",
                            inset: 0,
                            transform: SHUT_FLIP,
                            filter: stampShadow.lifted,
                        }}>
                            <StampFace stamp={stamp} active stretch />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default function Postcard({
    stamp,
    origin,
    onClose,
    onExitComplete,
}: {
    stamp: Stamp | null;
    origin: PostcardOrigin | null;
    onClose: () => void;
    onExitComplete: () => void;
}) {
    const dialogRef = useRef<HTMLDivElement>(null);
    useDialogA11y({ open: stamp !== null, onClose, dialogRef });

    return (
        <AnimatePresence onExitComplete={onExitComplete}>
            {stamp && (
                <PostcardLayer
                    key={stamp.city}
                    stamp={stamp}
                    origin={origin}
                    onClose={onClose}
                    dialogRef={dialogRef}
                />
            )}
        </AnimatePresence>
    );
}
