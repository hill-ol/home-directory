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
import Button from "@/components/ui/Button";
import StatusText from "@/components/ui/StatusText";
import { useContent } from "@/components/ContentProvider";
import type { ContactLink } from "@/content/contact";
import { saveDesktopLayout } from "@/app/studio/work/actions";
import {
    REFERENCE,
    boxesExcept,
    collides,
    itemBox,
    layoutItems,
    placeMissing,
    type ItemKind,
    type Position,
} from "@/lib/desktop-layout";
import { color, font, hairline, line, surface } from "@/lib/theme";

type Positions = Record<string, Position>;

const clamp = (value: number, min: number, max: number) =>
    Math.round(Math.min(max, Math.max(min, value)));

export default function DesktopArranger() {
    const router = useRouter();
    const { projects, stack, orgs, contact, bio } = useContent();
    const canvasRef = useRef<HTMLDivElement>(null);
    const [canvas, setCanvas] = useState(REFERENCE);

    const items = useMemo(
        () => layoutItems({ projects, stack, orgs, resume: contact.resume as ContactLink }),
        [projects, stack, orgs, contact.resume],
    );

    // Saved positions, plus a free spot for any project that has none yet.
    const initial = useMemo(() => {
        const saved: Positions = {};
        for (const item of items) if (item.at) saved[item.id] = item.at;
        return { ...saved, ...Object.fromEntries(placeMissing(items, bio.name)) };
    }, [items, bio.name]);

    const [positions, setPositions] = useState<Positions>(initial);
    const [status, setStatus] = useState<{ tone: "neutral" | "error"; text: string }>();
    const [saving, setSaving] = useState(false);
    const drag = useRef<{ id: string; x: number; y: number; top: number; left: number }>(null);

    // After a save refreshes the content, start again from the stored layout.
    const [base, setBase] = useState(initial);
    if (base !== initial) {
        setBase(initial);
        setPositions(initial);
    }

    useEffect(() => {
        const el = canvasRef.current;
        if (!el) return;
        const observer = new ResizeObserver(([entry]) =>
            setCanvas({ width: entry.contentRect.width, height: entry.contentRect.height }),
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const changed = items.filter(
        (item) =>
            positions[item.id] &&
            (positions[item.id].top !== item.at?.top || positions[item.id].left !== item.at?.left),
    );

    const overrides = (kind: ItemKind) =>
        Object.fromEntries(
            items.filter((i) => i.kind === kind).map((i) => [i.key, positions[i.id]]),
        );

    function move(id: string, top: number, left: number) {
        const item = items.find((i) => i.id === id);
        if (!item) return;
        const box = itemBox(item, { top: "0%", left: "0%" }, canvas);
        setPositions((prev) => ({
            ...prev,
            [id]: {
                top: `${clamp(top, 6, 100 - (box.h / canvas.height) * 100)}%`,
                left: `${clamp(left, 0, 100 - (box.w / canvas.width) * 100)}%`,
            },
        }));
        setStatus(undefined);
    }

    async function save() {
        setSaving(true);
        const result = await saveDesktopLayout(
            Object.fromEntries(changed.map((item) => [item.id, positions[item.id]])),
        );
        setSaving(false);

        if (result.ok) {
            setStatus({ tone: "neutral", text: "Saved." });
            router.refresh();
        } else {
            setStatus({ tone: "error", text: result.error });
        }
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
                borderRadius: "6px",
            }}
        >
            <BackLink href="/studio" style={{ marginBottom: 0 }}>studio</BackLink>
            <span style={{ fontFamily: font.body, fontWeight: 300, fontSize: "12px", color: color.inkSecondary, whiteSpace: "nowrap" }}>
                {changed.length === 0 ? "Drag any icon to move it." : `${changed.length} unsaved`}
            </span>
            <StatusText tone={status?.tone}>{status?.text ?? ""}</StatusText>
            <Button variant="quiet" disabled={changed.length === 0 || saving} onClick={() => setPositions(initial)}>
                RESET
            </Button>
            <Button disabled={changed.length === 0 || saving} onClick={save}>
                {saving ? "SAVING" : "SAVE LAYOUT"}
            </Button>
        </div>
    );

    return (
        <>
            <p className="md:hidden" style={{ padding: "96px 24px", fontFamily: font.body, fontWeight: 300, color: color.inkSecondary }}>
                The desktop layout only shows on wider screens. Open this page on a laptop to arrange it.
            </p>

            <DesktopCanvas canvasRef={canvasRef} after={toolbar}>
                    {/* What the homepage draws, at the positions being edited. Not clickable. */}
                    <div style={{ display: "contents", pointerEvents: "none" }}>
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
                                    label={project.home ? project.filename : `${project.filename} · new`}
                                    variant="desktop"
                                    position={at}
                                />
                            );
                        })}
                        <DesktopHero />
                    </div>

                    {/* One invisible handle over each icon, which is what gets dragged. */}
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
                                aria-label={`${item.label}, top ${at.top}, left ${at.left}. Drag or use arrow keys to move.`}
                                onPointerDown={(event) => {
                                    event.currentTarget.setPointerCapture(event.pointerId);
                                    drag.current = {
                                        id: item.id,
                                        x: event.clientX,
                                        y: event.clientY,
                                        top: parseFloat(at.top),
                                        left: parseFloat(at.left),
                                    };
                                }}
                                onPointerMove={(event) => {
                                    const d = drag.current;
                                    if (!d || d.id !== item.id) return;
                                    move(
                                        item.id,
                                        d.top + ((event.clientY - d.y) / canvas.height) * 100,
                                        d.left + ((event.clientX - d.x) / canvas.width) * 100,
                                    );
                                }}
                                onPointerUp={() => (drag.current = null)}
                                onKeyDown={(event) => {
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
                                    move(item.id, parseFloat(at.top) + d[0], parseFloat(at.left) + d[1]);
                                }}
                                style={{
                                    position: "absolute",
                                    top: at.top,
                                    left: at.left,
                                    width: `${box.w}px`,
                                    height: `${box.h}px`,
                                    zIndex: 20,
                                    padding: 0,
                                    cursor: "grab",
                                    touchAction: "none",
                                    background: "none",
                                    border: "none",
                                }}
                            >
                                {crowded && (
                                    <span
                                        aria-hidden="true"
                                        style={{
                                            position: "absolute",
                                            inset: "-5px",
                                            border: `1px dashed ${color.pinkText}`,
                                            borderRadius: "4px",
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
