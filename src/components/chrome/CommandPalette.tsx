"use client";

import { Command as CommandKey, MagnifyingGlass } from "@phosphor-icons/react/ssr";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

import FolderGlyph from "@/components/glyphs/FolderGlyph";
import { useContent } from "@/components/providers/ContentProvider";
import { Backdrop, DialogLayer } from "@/components/ui/Dialog";
import StatusText from "@/components/ui/StatusText";
import TextIcon from "@/components/ui/TextIcon";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import { buildCommands, COMMAND_GROUPS, filterCommands, type Command } from "@/lib/commands";
import { projectHref } from "@/lib/content/projects";
import { wrap } from "@/lib/math";
import { color, hairline, line, radius, shadow, speed, text } from "@/lib/theme";

const PANEL_WIDTH = 560;
const PLACEHOLDER = "Search pages, projects and links";

const optionId = (listId: string, index: number) => `${listId}-option-${index}`;

interface PaletteProps {
    open: boolean;
    onClose: () => void;
    openProjectHere: (slug: string) => boolean;
}

export default function CommandPalette({ open, onClose, openProjectHere }: PaletteProps) {
    const dialogRef = useRef<HTMLDivElement>(null);

    useDialogA11y({ open, onClose, dialogRef });

    return (
        <AnimatePresence>
            {open && (
                <>
                    <Backdrop key="palette-backdrop" onClick={onClose} />

                    <DialogLayer key="palette-layer" style={{ alignItems: "flex-start", paddingTop: "12vh" }}>
                        <motion.div
                            ref={dialogRef}
                            data-palette
                            role="dialog"
                            aria-modal="true"
                            aria-label="Search"
                            tabIndex={-1}
                            initial={{ opacity: 0, y: -8, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -8, scale: 0.98 }}
                            transition={{ duration: speed.quick, ease: "easeOut" }}
                            style={{
                                width: `min(${PANEL_WIDTH}px, calc(100vw - 32px))`,
                                pointerEvents: "auto",
                                overflow: "hidden",
                                backgroundColor: color.card,
                                borderRadius: radius.panel,
                                boxShadow: shadow.dialog,
                            }}
                        >
                            <PaletteBody onClose={onClose} openProjectHere={openProjectHere} />
                        </motion.div>
                    </DialogLayer>
                </>
            )}
        </AnimatePresence>
    );
}

function PaletteBody({ onClose, openProjectHere }: Omit<PaletteProps, "open">) {
    const router = useRouter();
    const { projects, contact } = useContent();
    const commands = useMemo(() => buildCommands({ projects, contact }), [projects, contact]);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const listId = useId();

    const results = filterCommands(commands, query);
    const activeIndex = results.length > 0 ? Math.min(active, results.length - 1) : -1;

    useEffect(() => {
        if (activeIndex < 0) return;
        document.getElementById(optionId(listId, activeIndex))?.scrollIntoView({ block: "nearest" });
    }, [activeIndex, listId]);

    function run(command: Command) {
        onClose();
        const { target } = command;

        if (target.kind === "page") {
            router.push(target.href);
        } else if (target.kind === "project") {
            if (!openProjectHere(target.slug)) router.push(projectHref(target.slug));
        } else if (target.external) {
            window.open(target.href, "_blank", "noopener,noreferrer");
        } else {
            window.location.href = target.href;
        }
    }

    function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (results.length === 0) return;
            setActive(wrap(activeIndex + (event.key === "ArrowDown" ? 1 : -1), results.length));
        } else if (event.key === "Enter" && activeIndex >= 0 && !event.nativeEvent.isComposing) {
            event.preventDefault();
            run(results[activeIndex]);
        }
    }

    return (
        <>
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "14px 16px",
                    borderBottom: hairline(line.divider),
                }}
            >
                <MagnifyingGlass aria-hidden="true" size={18} weight="light" color={color.inkSecondary} />
                <input
                    role="combobox"
                    aria-label={PLACEHOLDER}
                    aria-expanded={results.length > 0}
                    aria-controls={listId}
                    aria-autocomplete="list"
                    aria-activedescendant={activeIndex >= 0 ? optionId(listId, activeIndex) : undefined}
                    placeholder={PLACEHOLDER}
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        setActive(0);
                    }}
                    onKeyDown={onKeyDown}
                    autoComplete="off"
                    spellCheck={false}
                    style={{
                        ...text.body,
                        flex: 1,
                        minWidth: 0,
                        maxWidth: "none",
                        padding: 0,
                        border: "none",
                        outline: "none",
                        background: "none",
                        color: color.ink,
                        caretColor: color.pinkText,
                    }}
                />
            </div>

            {results.length > 0 ? (
                <div
                    id={listId}
                    role="listbox"
                    aria-label="Results"
                    style={{ maxHeight: "min(360px, 50vh)", overflowY: "auto", padding: "6px" }}
                >
                    {COMMAND_GROUPS.map((group) => {
                        const items = results.flatMap((command, index) =>
                            command.group === group ? [{ command, index }] : [],
                        );
                        if (items.length === 0) return null;

                        return (
                            <div key={group} role="group" aria-label={group}>
                                <div
                                    aria-hidden="true"
                                    style={{ padding: "8px 10px 4px", color: color.inkSecondary, ...text.caption }}
                                >
                                    {group}
                                </div>

                                {items.map(({ command, index }) => {
                                    const selected = index === activeIndex;
                                    const Icon = command.icon;

                                    return (
                                        <div
                                            key={command.id}
                                            id={optionId(listId, index)}
                                            role="option"
                                            aria-selected={selected}
                                            onMouseMove={() => {
                                                if (!selected) setActive(index);
                                            }}
                                            onClick={() => run(command)}
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "12px",
                                                padding: "8px 10px",
                                                borderRadius: radius.card,
                                                cursor: "pointer",
                                                backgroundColor: selected ? color.pink : "transparent",
                                            }}
                                        >
                                            <span
                                                aria-hidden="true"
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    width: "26px",
                                                    height: "26px",
                                                    flexShrink: 0,
                                                    borderRadius: radius.small,
                                                    backgroundColor: selected ? color.card : "transparent",
                                                }}
                                            >
                                                {Icon ? (
                                                    <Icon size={18} weight="light" color={color.ink} />
                                                ) : (
                                                    <FolderGlyph width={18} />
                                                )}
                                            </span>

                                            <span style={{ ...text.meta, color: color.ink }}>{command.label}</span>

                                            {command.detail && (
                                                <span
                                                    style={{
                                                        ...text.label,
                                                        marginLeft: "auto",
                                                        color: selected ? color.ink : color.inkSecondary,
                                                    }}
                                                >
                                                    {command.detail}
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div style={{ padding: "20px 16px", textAlign: "center" }}>
                    <StatusText>{`No results for “${query}”`}</StatusText>
                </div>
            )}

            <div
                className="hidden md:flex"
                style={{
                    justifyContent: "space-between",
                    padding: "10px 16px",
                    borderTop: hairline(line.divider),
                    color: color.inkSecondary,
                    ...text.caption,
                }}
            >
                <span>Arrow keys to move, Enter to open</span>
                <ShortcutHint />
            </div>
        </>
    );
}

function ShortcutHint() {
    const mac = /mac|iphone|ipad/i.test(navigator.platform);

    return (
        <span>
            {mac ? <TextIcon icon={CommandKey} /> : "Ctrl "}K opens this anywhere
        </span>
    );
}