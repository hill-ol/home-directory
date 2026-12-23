"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import StackOrbit from "@/components/StackOrbit";
import OrgIcons from "@/components/OrgIcons";
import ResumeIcon from "@/components/ResumeIcon";
import DesktopHero from "@/components/DesktopHero";
import DesktopCanvas from "@/components/DesktopCanvas";
import FolderIcon from "@/components/FolderIcon";
import BackLink from "@/components/ui/BackLink";
import SaveBar from "@/components/ui/SaveBar";
import { useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import { useEscape } from "@/hooks/useEscape";
import { useSave } from "@/hooks/useSave";
import { useContent } from "@/components/ContentProvider";
import type { Position } from "@/lib/content/schemas";
import { saveDesktopLayout } from "@/app/studio/work/actions";
import {
    REFERENCE,
    boxesExcept,
    collides,
    itemBox,
    layoutItems,
    placeMissing,
    type ItemKind,
} from "@/lib/desktop-layout";
import { color, hairline, line, radius, surface, text } from "@/lib/theme";
import { buttonReset } from "@/lib/styles";

type Positions = Record<string, Position>;

const ORIGIN: Position = { top: "0%", left: "0%" };

const where = (at: Position) => `top ${at.top}, left ${at.left}`;

const clamp = (value: number, min: number, max: number) =>
    Math.round(Math.min(max, Math.max(min, value)));

export default function DesktopArranger() {
    const router = useRouter();
    const { projects, stack, orgs, contact, bio } = useContent();
    const canvasRef = useRef<HTMLDivElement>(null);
    const [canvas, setCanvas] = useState(REFERENCE);

    const items = useMemo(
        () => layoutItems({ projects, stack, orgs, resume: contact.resume }),
        [projects, stack, orgs, contact.resume],
    );

    const initial = useMemo(() => {
        const saved: Positions = {};
        for (const item of items) if (item.at) saved[item.id] = item.at;
        return { ...saved, ...Object.fromEntries(placeMissing(items, bio.name)) };
    }, [items, bio.name]);

    const [positions, setPositions] = useState<Positions>(initial);
    const saving = useSave();
    const [announcement, setAnnouncement] = useState("");
    const drag = useRef<{ id: string; x: number; y: number; top: number; left: number; moved: boolean }>(null);
    const justDragged = useRef(false);
    // Click to pick up, click the canvas to place: the single-pointer alternative to dragging (WCAG 2.5.7).
    const [picked, setPicked] = useState<string | null>(null);

    useEscape(() => {
        setPicked(null);
        setAnnouncement("Cancelled.");
    }, picked !== null);

    function place(event: React.MouseEvent<HTMLDivElement>) {
        const item = items.find((i) => i.id === picked);
        const el = canvasRef.current;
        if (!item || !el) return;
        const rect = el.getBoundingClientRect();
        const box = itemBox(item, ORIGIN, canvas);
        const moved = move(
            item.id,
            ((event.clientY - rect.top - box.h / 2) / canvas.height) * 100,
            ((event.clientX - rect.left - box.w / 2) / canvas.width) * 100,
        );
        setPicked(null);
        if (moved) setAnnouncement(`${moved.item.label} placed: ${where(moved.at)}`);
    }

    const [base, setBase] = useState(initial);
    if (base !== initial) {
        setBase(initial);
        setPositions(initial);
    }

    useEffect(() => {
        const el = canvasRef.current;
        if (!el) return;
        const observer = new ResizeObserver(() =>
            setCanvas({ width: el.clientWidth, height: el.clientHeight }),
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const changed = items.filter(
        (item) =>
            positions[item.id] &&
            (positions[item.id].top !== item.at?.top || positions[item.id].left !== item.at?.left),
    );
    useUnsavedWarning(changed.length > 0);

    const overrides = (kind: ItemKind) =>
        Object.fromEntries(
            items.filter((i) => i.kind === kind).map((i) => [i.key, positions[i.id]]),
        );

    function move(id: string, top: number, left: number) {
        const item = items.find((i) => i.id === id);
        if (!item) return;
        const box = itemBox(item, ORIGIN, canvas);
        const at = {
            top: `${clamp(top, 6, 100 - (box.h / canvas.height) * 100)}%`,
            left: `${clamp(left, 0, 100 - (box.w / canvas.width) * 100)}%`,
        };
        setPositions((prev) => ({ ...prev, [id]: at }));
        saving.clear();
        return { item, at };
    }

    function save() {
        saving.save(
            () => saveDesktopLayout(Object.fromEntries(changed.map((item) => [item.id, positions[item.id]]))),
            (result) => { if (result.ok) router.refresh(); },
        );
    }

    const toolbar = (
        <div
            style={{
                position: "fixed",
                bottom: "24px",
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 30,
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "10px 14px",
                backgroundColor: surface.panel,
                backdropFilter: "blur(12px)",
                border: hairline(line.card),
                borderRadius: radius.card,
            }}
        >
            <BackLink href="/studio" style={{ margin: "-13px 0" }}>studio</BackLink>
            {changed.length === 0 && (
                <span style={{ ...text.label, color: color.inkSecondary, whiteSpace: "nowrap" }}>
                    Drag an icon, or click it then click a spot.
                </span>
            )}
            <span role="status" className="sr-only">{announcement}</span>
            <SaveBar
                state={saving}
                dirty={changed.length > 0}
                onSave={save}
                onRevert={() => setPositions(initial)}
                saveLabel="Save layout"
                revertLabel="Reset"
                unsaved={`${changed.length} unsaved`}
            />
        </div>
    );

    return (
        <>
            <p className="md:hidden" style={{ padding: "96px 24px", ...text.body, color: color.inkSecondary }}>
                The desktop layout only shows on wider screens. Open this page on a laptop to arrange it.
            </p>

            <DesktopCanvas canvasRef={canvasRef} after={toolbar}>
                    <div inert style={{ display: "contents", pointerEvents: "none" }}>
                        <StackOrbit positions={overrides("stack")} />
                        <OrgIcons positions={overrides("org")} />
                        <ResumeIcon at={positions.resume} />
                        {projects.map((project) => {
                            const at = positions[`project:${project.slug}`];
                            if (!at) return null;
                            return (
                                <FolderIcon
                                    key={project.slug}
                                    slug={project.slug}
                                    label={project.home ? project.filename : `${project.filename} (new)`}
                                    variant="desktop"
                                    position={at}
                                />
                            );
                        })}
                        <DesktopHero />
                    </div>

                    {picked && (
                        <div
                            aria-hidden="true"
                            onClick={place}
                            style={{ position: "absolute", inset: 0, zIndex: 15, cursor: "crosshair" }}
                        />
                    )}

                    {items.map((item) => {
                        const at = positions[item.id];
                        if (!at) return null;

                        const box = itemBox(item, at, canvas);
                        const crowded = collides(
                            box,
                            boxesExcept(items, bio.name, canvas, positions, item.id),
                        );

                        return (
                            <button
                                key={item.id}
                                aria-label={`${item.label}, ${where(at)}. Arrow keys move it.`}
                                aria-pressed={picked === item.id}
                                onPointerDown={(event) => {
                                    event.currentTarget.setPointerCapture(event.pointerId);
                                    drag.current = {
                                        id: item.id,
                                        x: event.clientX,
                                        y: event.clientY,
                                        top: parseFloat(at.top),
                                        left: parseFloat(at.left),
                                        moved: false,
                                    };
                                }}
                                onPointerMove={(event) => {
                                    const d = drag.current;
                                    if (!d || d.id !== item.id) return;
                                    if (event.buttons === 0) {
                                        drag.current = null;
                                        return;
                                    }
                                    if (!d.moved && Math.hypot(event.clientX - d.x, event.clientY - d.y) < 4) return;
                                    d.moved = true;
                                    justDragged.current = true;
                                    move(
                                        item.id,
                                        d.top + ((event.clientY - d.y) / canvas.height) * 100,
                                        d.left + ((event.clientX - d.x) / canvas.width) * 100,
                                    );
                                }}
                                onPointerUp={() => (drag.current = null)}
                                onPointerCancel={() => (drag.current = null)}
                                onLostPointerCapture={() => (drag.current = null)}
                                onClick={(event) => {
                                    if (justDragged.current) {
                                        justDragged.current = false;
                                        return;
                                    }
                                    // detail is 0 for Enter or Space, which have the arrow keys instead.
                                    if (event.detail === 0) return;
                                    const next = picked === item.id ? null : item.id;
                                    setPicked(next);
                                    setAnnouncement(next ? `${item.label} picked up. Click where it should go, or press Escape.` : "Cancelled.");
                                }}
                                onKeyDown={(event) => {
                                    const d0 = drag.current;
                                    if (event.key === "Escape" && d0?.moved && d0.id === item.id) {
                                        move(item.id, d0.top, d0.left);
                                        drag.current = null;
                                        justDragged.current = true;
                                        setAnnouncement("Move cancelled.");
                                        return;
                                    }
                                    const step = event.shiftKey ? 5 : 1;
                                    const delta: Record<string, [number, number]> = {
                                        ArrowUp: [-step, 0],
                                        ArrowDown: [step, 0],
                                        ArrowLeft: [0, -step],
                                        ArrowRight: [0, step],
                                    };
                                    const d = delta[event.key];
                                    if (!d) return;
                                    event.preventDefault();
                                    const moved = move(item.id, parseFloat(at.top) + d[0], parseFloat(at.left) + d[1]);
                                    if (moved) {
                                        setAnnouncement(`${moved.item.label}: ${where(moved.at)}`);
                                    }
                                }}
                                style={{
                                    position: "absolute",
                                    top: at.top,
                                    left: at.left,
                                    width: `${box.w}px`,
                                    height: `${box.h}px`,
                                    zIndex: 20,
                                    ...buttonReset,
                                    cursor: "grab",
                                    touchAction: "none",
                                }}
                            >
                                {(picked === item.id || crowded) && (
                                    <span
                                        aria-hidden="true"
                                        style={{
                                            position: "absolute",
                                            inset: "-5px",
                                            border: picked === item.id
                                                ? `2px solid ${color.pinkText}`
                                                : `1px dashed ${color.pinkText}`,
                                            borderRadius: radius.small,
                                        }}
                                    />
                                )}
                            </button>
                        );
                    })}
            </DesktopCanvas>
        </>
    );
}
