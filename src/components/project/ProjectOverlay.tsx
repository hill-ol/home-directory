"use client";

import { ArrowsOutCardinal, X } from "@phosphor-icons/react/ssr";
import {
    AnimatePresence,
    animate,
    motion,
    useDragControls,
    useMotionValue,
    useReducedMotion,
    type Variants,
} from "framer-motion";
import {
    useRef,
    type CSSProperties,
    type KeyboardEvent,
    type PointerEvent,
    type ReactNode,
    type RefObject,
} from "react";

import ProjectHeader from "@/components/project/ProjectHeader";
import ProjectLinks from "@/components/project/ProjectLinks";
import ProjectMetaRow from "@/components/project/ProjectMetaRow";
import { PAGE_WIDTH, proseStyle } from "@/components/project/variants";
import type { Project } from "@/lib/content/schemas";
import { Backdrop } from "@/components/ui/Dialog";
import IconButton from "@/components/ui/IconButton";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import { useFocusOnOpen, useWindowA11y } from "@/hooks/useWindowA11y";
import { clamp } from "@/lib/math";
import { color, layer, radius, shadow, speed } from "@/lib/theme";

export type OverlayVariant = "window" | "modal";

const START_SCALE = 0.2;
const ESTIMATED_HEIGHT = 520;
const MENU_BAR_CLEARANCE = 40;
const VIEWPORT_SHARE = 0.92;
const NUDGE = { step: 10, large: 50, jump: 2 };

const spring = { type: "spring", stiffness: 260, damping: 28, mass: 0.6 } as const;

const anchorStyle: CSSProperties = {
    position: "fixed",
    top: `max(5vh, ${MENU_BAR_CLEARANCE}px)`,
    left: "50%",
    width: `min(${PAGE_WIDTH}px, ${VIEWPORT_SHARE * 100}vw)`,
    transform: "translateX(-50%)",
};

const panelStyle: CSSProperties = {
    transformOrigin: "50% 0",
    width: "100%",
    maxHeight: "90vh",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    backgroundColor: color.card,
    borderRadius: radius.panel,
    boxShadow: shadow.dialog,
};

const OPEN = { opacity: 1, transform: "translate(0px, 0px) scale(1)" };

function collapsedTransform(origin: DOMRect | null, offsetX = 0, offsetY = 0): string {
    if (!origin) return `scale(${START_SCALE})`;
    const width = Math.min(PAGE_WIDTH, window.innerWidth * VIEWPORT_SHARE);
    const x = origin.left + origin.width / 2 - window.innerWidth / 2 - offsetX;
    const y = origin.top - Math.max(window.innerHeight * 0.05, MENU_BAR_CLEARANCE) - offsetY;
    return `translate(${x}px, ${y}px) scale(${origin.width / width}, ${origin.height / ESTIMATED_HEIGHT})`;
}

interface OverlayProps {
    project: Project | null;
    folderRect: DOMRect | null;
    onClose: () => void;
}

export default function ProjectOverlay({
                                           variant,
                                           ...props
                                       }: OverlayProps & { variant: OverlayVariant }) {
    return variant === "window" ? <WindowLayer {...props} /> : <ProjectModal {...props} />;
}

function PanelContent({
                          project,
                          titleId,
                          controls,
                          handle,
                      }: {
    project: Project;
    titleId: string;
    controls: ReactNode;
    handle?: {
        onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
        onDoubleClick: () => void;
    };
}) {
    return (
        <>
            <div
                {...handle}
                style={handle && { cursor: "grab", touchAction: "none", userSelect: "none" }}
            >
                <ProjectHeader
                    filename={project.filename}
                    title={project.title}
                    variant="overlay"
                    titleId={titleId}
                >
                    <div
                        style={{
                            position: "absolute",
                            top: "14px",
                            right: "14px",
                            display: "flex",
                            flexDirection: "row-reverse",
                            gap: "8px",
                        }}
                    >
                        {controls}
                    </div>
                </ProjectHeader>
            </div>

            <div
                style={{
                    minHeight: 0,
                    padding: "32px",
                    overflowY: "auto",
                    overscrollBehavior: "contain",
                }}
            >
                <p style={proseStyle("overlay", "inkSecondary")}>{project.tagline}</p>
                <ProjectMetaRow project={project} variant="overlay" />
                <p style={proseStyle("overlay")}>{project.description}</p>
                <ProjectLinks project={project} variant="overlay" />
            </div>
        </>
    );
}

function ProjectModal({ project, folderRect, onClose }: OverlayProps) {
    const dialogRef = useRef<HTMLDivElement>(null);
    const collapsed = project ? collapsedTransform(folderRect) : null;
    const titleId = project ? `project-title-${project.slug}` : "";

    useDialogA11y({ open: project !== null, onClose, dialogRef });

    return (
        <AnimatePresence>
            {project && collapsed && (
                <>
                    <Backdrop key="project-backdrop" level="overlay" duration={0.25} onClick={onClose} />

                    <div style={{ ...anchorStyle, zIndex: layer.overlay + 1 }}>
                        <motion.div
                            ref={dialogRef}
                            key={`project-dialog-${project.slug}`}
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby={titleId}
                            tabIndex={-1}
                            initial={{ opacity: folderRect ? 1 : 0, transform: collapsed }}
                            animate={OPEN}
                            exit={{ opacity: 0, transform: collapsed }}
                            transition={spring}
                            style={panelStyle}
                        >
                            <PanelContent
                                project={project}
                                titleId={titleId}
                                controls={
                                    <IconButton
                                        icon={X}
                                        label={`Close ${project.title}`}
                                        onClick={onClose}
                                        size="sm"
                                        tone="accent"
                                        iconHover="spin"
                                    />
                                }
                            />
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}

function WindowLayer({ project, folderRect, onClose }: OverlayProps) {
    const windowRef = useRef<HTMLDivElement>(null);
    const boundsRef = useRef<HTMLDivElement>(null);

    useWindowA11y({ openKey: project?.slug ?? null, onClose, windowRef });

    return (
        <>
            <div
                ref={boundsRef}
                aria-hidden="true"
                style={{
                    position: "fixed",
                    inset: `${MENU_BAR_CLEARANCE}px 0 0`,
                    pointerEvents: "none",
                }}
            />

            <AnimatePresence mode="wait">
                {project && (
                    <ProjectWindow
                        key={project.slug}
                        project={project}
                        folderRect={folderRect}
                        onClose={onClose}
                        windowRef={windowRef}
                        boundsRef={boundsRef}
                    />
                )}
            </AnimatePresence>
        </>
    );
}

function ProjectWindow({
                           project,
                           folderRect,
                           onClose,
                           windowRef,
                           boundsRef,
                       }: {
    project: Project;
    folderRect: DOMRect | null;
    onClose: () => void;
    windowRef: RefObject<HTMLDivElement | null>;
    boundsRef: RefObject<HTMLDivElement | null>;
}) {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const dragControls = useDragControls();
    const dragRef = useRef<HTMLDivElement>(null);
    const reduceMotion = useReducedMotion();
    const titleId = `project-title-${project.slug}`;

    useFocusOnOpen(windowRef);

    const variants: Variants = {
        emerging: () => ({
            opacity: folderRect ? 1 : 0,
            transform: collapsedTransform(folderRect, x.get(), y.get()),
        }),
        collapsed: () => ({
            opacity: 0,
            transform: collapsedTransform(folderRect, x.get(), y.get()),
        }),
        open: OPEN,
    };

    function startDrag(event: PointerEvent<HTMLDivElement>) {
        dragControls.start(event);
    }

    function recenter() {
        animate(x, 0, spring);
        animate(y, 0, spring);
    }

    function nudge(event: KeyboardEvent<HTMLButtonElement>) {
        const step = event.shiftKey ? NUDGE.large : NUDGE.step;
        const deltas: Record<string, [number, number]> = {
            ArrowLeft: [-step, 0],
            ArrowRight: [step, 0],
            ArrowUp: [0, -step],
            ArrowDown: [0, step],
        };
        const delta = deltas[event.key];
        const box = dragRef.current?.getBoundingClientRect();
        const bounds = boundsRef.current?.getBoundingClientRect();
        if (!delta || !box || !bounds) return;

        event.preventDefault();
        const dx = clamp(delta[0], bounds.left - box.left, bounds.right - box.right);
        const dy = clamp(delta[1], bounds.top - box.top, bounds.bottom - box.bottom);
        x.set(x.get() + dx);
        y.set(y.get() + dy);

        if (reduceMotion) return;
        event.currentTarget.querySelector("svg")?.animate(
            [{ translate: `${Math.sign(dx) * NUDGE.jump}px ${Math.sign(dy) * NUDGE.jump}px` }, { translate: "0 0" }],
            { duration: speed.settle * 1000, easing: "ease-out" },
        );
    }

    return (
        <div style={{ ...anchorStyle, zIndex: layer.window }}>
            <motion.div
                ref={dragRef}
                drag
                dragListener={false}
                dragControls={dragControls}
                dragConstraints={boundsRef}
                dragMomentum={false}
                dragElastic={0}
                style={{ x, y }}
            >
                <motion.div
                    ref={windowRef}
                    role="dialog"
                    aria-labelledby={titleId}
                    tabIndex={-1}
                    variants={variants}
                    initial="emerging"
                    animate="open"
                    exit="collapsed"
                    transition={spring}
                    style={panelStyle}
                >
                    <PanelContent
                        project={project}
                        titleId={titleId}
                        handle={{ onPointerDown: startDrag, onDoubleClick: recenter }}
                        controls={
                            <>
                                <span
                                    onPointerDown={(event) => event.stopPropagation()}
                                    style={{ display: "contents" }}
                                >
                                    <IconButton
                                        icon={X}
                                        label={`Close ${project.title}`}
                                        onClick={onClose}
                                        size="sm"
                                        tone="accent"
                                        iconHover="spin"
                                    />
                                </span>
                                <IconButton
                                    icon={ArrowsOutCardinal}
                                    label="Move window with the arrow keys"
                                    onClick={() => {}}
                                    onKeyDown={nudge}
                                    size="sm"
                                    tone="accent"
                                    iconHover="spread"
                                    style={{ cursor: "grab" }}
                                />
                            </>
                        }
                    />
                </motion.div>
            </motion.div>
        </div>
    );
}