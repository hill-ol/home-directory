"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";

import { FOLDER_FILL } from "@/components/glyphs/FolderGlyph";
import PdfGlyph from "@/components/glyphs/PdfGlyph";
import { useContent } from "@/components/providers/ContentProvider";
import { useEscape } from "@/hooks/useEscape";
import { alpha, color, font, hairline, layer, line, radius, surface, text, transition } from "@/lib/theme";
import { ICON_SIZE } from "@/lib/desktop-layout";

const rotations = [-14, -5, 5, 15];
const CARD = { width: 72, height: 120, logo: 40, rise: 16 };
const PDF_WIDTH = Math.round((CARD.logo * ICON_SIZE.pdf.width) / ICON_SIZE.pdf.height);

export default function TakeWhatYouNeed() {
    const { contact } = useContent();
    const contactLinks = Object.values(contact);
    const [open, setOpen] = useState(false);
    const [hovered, setHovered] = useState<string | null>(null);
    const pathname = usePathname();
    const [lastPathname, setLastPathname] = useState(pathname);

    if (pathname !== lastPathname) {
        setLastPathname(pathname);
        setOpen(false);
    }

    const buttonRef = useRef<HTMLButtonElement>(null);
    useEscape(() => {
        setOpen(false);
        buttonRef.current?.focus();
    }, open);

    return (
        <>
            <div
                onClick={() => setOpen(false)}
                style={{
                    position: "fixed",
                    inset: 0,
                    // "none", not blur(0px): a zero blur still makes the
                    // browser re-filter the whole viewport on every frame.
                    backdropFilter: open ? "blur(10px)" : "none",
                    WebkitBackdropFilter: open ? "blur(10px)" : "none",
                    backgroundColor: open ? surface.scrim : surface.scrimClear,
                    zIndex: layer.scrim,
                    pointerEvents: open ? "auto" : "none",
                    transition: transition(["backdrop-filter", "background-color"], "fade"),
                }}
            />

            {/* inert, not just opacity: hidden links must leave the tab order and the accessibility tree. */}
            <div
                id="reach-out-links"
                inert={!open}
                style={{
                    position: "fixed",
                    top: "50%",
                    left: "50%",
                    transform: open
                        ? "translate(-50%, -50%) scale(1)"
                        : "translate(-50%, -48%) scale(0.96)",
                    zIndex: layer.chrome,
                    width: "340px",
                    height: "300px",
                    opacity: open ? 1 : 0,
                    pointerEvents: open ? "auto" : "none",
                    transition: transition(["opacity", "transform"], "fade"),
                }}
            >
                <svg
                    width="340" height="300" viewBox="0 0 340 300" fill="none"
                    style={{ position: "absolute", top: 0, left: 0, zIndex: 1 }}
                >
                    <path
                        d="M16,300 Q4,300 4,288 L4,48 Q4,36 16,36 L108,36 Q116,36 120,44 L130,60 Q134,68 142,68 L324,68 Q336,68 336,80 L336,288 Q336,300 324,300 Z"
                        fill={FOLDER_FILL.tab}
                    />
                </svg>

                <div
                    style={{
                        position: "absolute",
                        top: "-22px",
                        left: 0,
                        right: 0,
                        zIndex: 2,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "flex-end",
                        gap: "10px",
                        paddingLeft: "16px",
                    }}
                >
                    {contactLinks.map((c, i) => {
                        const isHov = hovered === c.label;
                        return (
                            <a
                                key={c.label}
                                href={c.href}
                                target={c.external ? "_blank" : undefined}
                                rel={c.external ? "noopener noreferrer" : undefined}
                                onMouseEnter={() => setHovered(c.label)}
                                onMouseLeave={() => setHovered(null)}
                                style={{
                                    width: `${CARD.width}px`,
                                    height: `${CARD.height}px`,
                                    boxSizing: "border-box",
                                    padding: "10px 8px",
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    gap: "8px",
                                    textDecoration: "none",
                                    backgroundColor: color.card,
                                    border: hairline(line.card),
                                    borderRadius: radius.small,
                                    boxShadow: `0 2px 6px ${alpha(color.ink, 0.1)}`,
                                    transform: `rotate(${rotations[i]}deg) translateY(${isHov ? -CARD.rise : 0}px)`,
                                    transition: transition("transform", "settle"),
                                    transformOrigin: "bottom center",
                                }}
                            >
                                <span
                                    style={{
                                        width: `${CARD.logo}px`,
                                        height: `${CARD.logo}px`,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        flexShrink: 0,
                                    }}
                                >
                                    {c.icon ? (
                                        <Image
                                            src={c.icon}
                                            alt=""
                                            width={CARD.logo}
                                            height={CARD.logo}
                                            style={{ objectFit: "contain" }}
                                        />
                                    ) : (
                                        <PdfGlyph width={PDF_WIDTH} />
                                    )}
                                </span>

                                <span style={{ ...text.label, color: color.ink, whiteSpace: "nowrap" }}>
                                    {c.label}
                                </span>
                            </a>
                        );
                    })}
                </div>

                <svg
                    width="340" height="300" viewBox="0 0 340 300" fill="none"
                    style={{ position: "absolute", top: 0, left: 0, zIndex: 3, pointerEvents: "none" }}
                >
                    <rect x="4" y="72" width="332" height="228" rx="10" fill={FOLDER_FILL.body}/>
                    <text
                        x="170" y="192"
                        textAnchor="middle"
                        fontSize="24"
                        fontFamily={font.display}
                        fill={color.ink}
                    >
                        Reach Out!
                    </text>
                </svg>
            </div>

            <button
                ref={buttonRef}
                aria-expanded={open}
                aria-controls="reach-out-links"
                onClick={() => setOpen((o) => !o)}
                className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-8"
                style={{
                    right: "40px",
                    zIndex: layer.chrome,
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    backgroundColor: color.ink,
                    color: color.cream,
                    border: "none",
                    borderRadius: radius.pill,
                    padding: "8px 16px",
                    cursor: "pointer",
                    ...text.label,
                    transition: transition("transform"),
                    transform: open ? "scale(0.97)" : "scale(1)",
                }}
            >
        <span
            aria-hidden="true"
            style={{
                width: "8px",
                height: "8px",
                borderRadius: radius.round,
                backgroundColor: color.pink,
                flexShrink: 0,
            }}
        />
                reach out
            </button>
        </>
    );
}