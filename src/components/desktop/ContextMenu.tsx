"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
    type KeyboardEvent as ReactKeyboardEvent,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from "react";

import { type SiteContent, useContent } from "@/components/providers/ContentProvider";
import { useCommandPalette } from "@/components/providers/CommandPaletteProvider";
import { useEscape } from "@/hooks/useEscape";
import { useRestoreFocus } from "@/hooks/useRestoreFocus";
import { uptime } from "@/lib/content/bio-text";
import { clamp, wrap } from "@/lib/math";
import { applyStyle } from "@/lib/hover";
import { color, hairline, layer, line, media, radius, shadow, size, surface, text, transition } from "@/lib/theme";

interface MenuItem {
    label: string;
    dividerAfter?: boolean;
    action?: () => void;
}

const MENU_WIDTH = 240;
const VIEWPORT_PADDING = 16;

const MENU_ITEM = '[role="menuitem"]';

const highlight = applyStyle<HTMLButtonElement>({
    backgroundColor: color.pink,
});

const clearHighlight = applyStyle<HTMLButtonElement>({
    backgroundColor: "transparent",
});

function uptimeLabel(start: string): string {
    const { totalMonths, days } = uptime(start);
    return `${totalMonths}mo ${days}d`;
}

function openInNewTab(url: string): void {
    window.open(url, "_blank", "noopener,noreferrer");
}

function buildItems(
    { bio, contact }: Pick<SiteContent, "bio" | "contact">,
    openSearch: () => void,
): MenuItem[] {
    return [
        { label: bio.name, dividerAfter: true },
        { label: bio.study },
        { label: `Co-op at ${bio.coop}` },
        { label: bio.gradClass, dividerAfter: true },
        {
            label: "Search",
            action: openSearch,
            dividerAfter: true,
        },
        {
            label: "View Resume",
            action: () => openInNewTab(contact.resume.href),
        },
        {
            label: "GitHub",
            action: () => openInNewTab(contact.github.href),
        },
        {
            label: "LinkedIn",
            action: () => openInNewTab(contact.linkedin.href),
            dividerAfter: true,
        },
        { label: `Uptime: ${uptimeLabel(bio.uptimeStart)}` },
        { label: "Build: Next.js 16 on Vercel" },
    ];
}

const row = {
    display: "block",
    width: "100%",
    padding: "6px 12px",
    borderRadius: radius.card,
    textAlign: "left",
    userSelect: "none",
} as const;

function ActionRow({ label, onRun }: { label: string; onRun: () => void }) {
    return (
        <button
            type="button"
            role="menuitem"
            onClick={onRun}
            onMouseEnter={(event) => {
                event.currentTarget.focus();
                highlight(event);
            }}
            onMouseLeave={clearHighlight}
            onFocus={highlight}
            onBlur={clearHighlight}
            style={{
                ...row,
                ...text.label,
                color: color.ink,
                backgroundColor: "transparent",
                border: "none",
                cursor: "pointer",
                transition: transition("background-color", "quick"),
            }}
        >
            {label}
        </button>
    );
}

function InfoRow({ label, heading = false }: { label: string; heading?: boolean }) {
    return (
        <div
            role="presentation"
            style={{
                ...row,
                ...(heading ? { ...text.heading, fontSize: size.body } : text.label),
                color: heading ? color.ink : color.inkSecondary,
            }}
        >
            {label}
        </div>
    );
}

export default function ContextMenu() {
    const { bio, contact } = useContent();
    const { openPalette } = useCommandPalette();
    const [visible, setVisible] = useState(false);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const menuRef = useRef<HTMLDivElement>(null);

    useEscape(() => setVisible(false), visible);

    useRestoreFocus({
        open: visible,
        containerRef: menuRef,
        selector: MENU_ITEM,
    });

    useEffect(() => {
        const handleContextMenu = (event: MouseEvent) => {
            if (
                !window.matchMedia(media.md).matches
            ) {
                return;
            }

            const target = event.target;

            if (!(target instanceof HTMLElement)) {
                return;
            }

            if (
                target.closest(
                    "a, button, input, textarea, select, [contenteditable='true']",
                )
            ) {
                return;
            }

            event.preventDefault();
            setPosition({ x: event.clientX, y: event.clientY });
            setVisible(true);
        };

        const handleWindowClick = () => {
            setVisible(false);
        };

        window.addEventListener("contextmenu", handleContextMenu);
        window.addEventListener("click", handleWindowClick);

        return () => {
            window.removeEventListener(
                "contextmenu",
                handleContextMenu,
            );
            window.removeEventListener("click", handleWindowClick);
        };
    }, []);

    useLayoutEffect(() => {
        if (!visible) return;

        const menu = menuRef.current;
        if (!menu) return;

        const maxX =
            window.innerWidth - menu.offsetWidth - VIEWPORT_PADDING;

        const maxY =
            window.innerHeight - menu.offsetHeight - VIEWPORT_PADDING;

        setPosition((current) => {
            const x = clamp(current.x, VIEWPORT_PADDING, maxX);
            const y = clamp(current.y, VIEWPORT_PADDING, maxY);
            // Bail out when already in bounds, or this would loop.
            return x === current.x && y === current.y
                ? current
                : { x, y };
        });
    }, [visible]);

    const handleMenuKeyDown = (
        event: ReactKeyboardEvent<HTMLDivElement>,
    ) => {
        const rows = Array.from(
            menuRef.current?.querySelectorAll<HTMLButtonElement>(
                MENU_ITEM,
            ) ?? [],
        );

        if (rows.length === 0) return;

        const current = rows.indexOf(
            document.activeElement as HTMLButtonElement,
        );

        const focus = (index: number) => {
            event.preventDefault();
            rows[index].focus();
        };

        if (event.key === "ArrowDown") focus(current < 0 ? 0 : wrap(current + 1, rows.length));
        if (event.key === "ArrowUp") focus(current < 0 ? rows.length - 1 : wrap(current - 1, rows.length));

        if (event.key === "Home") focus(0);
        if (event.key === "End") focus(rows.length - 1);

        if (event.key === "Tab") {
            // Tab moves on normally, and the menu closes behind it.
            setVisible(false);
        }
    };

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    ref={menuRef}
                    key="context-menu"
                    role="menu"
                    aria-label="Desktop actions"
                    initial={{ opacity: 0, scale: 0.95, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -4 }}
                    transition={{ duration: 0.12, ease: "easeOut" }}
                    // Keeps the window click listener from closing the menu before a row runs.
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={handleMenuKeyDown}
                    style={{
                        position: "fixed",
                        top: position.y,
                        left: position.x,
                        zIndex: layer.menu,
                        width: `${MENU_WIDTH}px`,
                        maxHeight: `calc(100vh - ${VIEWPORT_PADDING * 2}px)`,
                        padding: "4px",
                        overflowY: "auto",
                        overscrollBehavior: "contain",
                        backgroundColor: surface.panel,
                        backdropFilter: "blur(20px)",
                        WebkitBackdropFilter: "blur(20px)",
                        border: hairline(line.card),
                        borderRadius: radius.panel,
                        boxShadow: shadow.menu,
                    }}
                >
                    {buildItems({ bio, contact }, openPalette).map(({ label, action, dividerAfter }, index) => (
                        <div key={label}>
                            {action ? (
                                <ActionRow
                                    label={label}
                                    onRun={() => {
                                        // Synchronous, or browsers block window.open as not from a gesture.
                                        action();
                                        setVisible(false);
                                    }}
                                />
                            ) : (
                                <InfoRow label={label} heading={index === 0} />
                            )}

                            {dividerAfter && (
                                <div role="separator" style={{ margin: "4px 0", borderTop: hairline(line.card) }} />
                            )}
                        </div>
                    ))}
                </motion.div>
            )}
        </AnimatePresence>
    );
}
