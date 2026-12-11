"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";

import PdfGlyph from "@/components/glyphs/PdfGlyph";
import { useContent } from "@/components/ContentProvider";
import { color, font, hairline, line, surface } from "@/lib/theme";

const rotations = [-14, -5, 5, 15];

export default function TakeWhatYouNeed() {
    const { contactLinks } = useContent();
    const [open, setOpen] = useState(false);
    const [hovered, setHovered] = useState<string | null>(null);
    const pathname = usePathname();
    const [lastPathname, setLastPathname] = useState(pathname);

    if (pathname !== lastPathname) {
        setLastPathname(pathname);
        setOpen(false);
    }

    const buttonRef = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (!open) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            setOpen(false);
            buttonRef.current?.focus();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    return (
        <>
            {/* Blur backdrop */}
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
                    zIndex: 40,
                    pointerEvents: open ? "auto" : "none",
                    transition: "backdrop-filter 0.5s ease, background-color 0.5s ease",
                }}
            />

            {/*
             * Folder popup.
             *
             * inert while closed, and that is not optional. The folder is
             * hidden with opacity alone so it can fade, but neither opacity 0
             * nor pointerEvents: none takes an element out of the tab order,
             * so without this the four contact links sit in the tab sequence
             * ahead of the button that reveals them: a keyboard user lands on
             * four invisible stops. inert also drops the subtree from the
             * accessibility tree, so screen readers skip it too.
             */}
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
                    zIndex: 50,
                    width: "340px",
                    height: "300px",
                    opacity: open ? 1 : 0,
                    pointerEvents: open ? "auto" : "none",
                    transition: "opacity 0.45s ease, transform 0.45s ease",
                }}
            >
                {/* LAYER 1 — folder back */}
                <svg
                    width="340" height="300" viewBox="0 0 340 300" fill="none"
                    style={{ position: "absolute", top: 0, left: 0, zIndex: 1 }}
                >
                    <path
                        d="M16,300 Q4,300 4,288 L4,48 Q4,36 16,36 L108,36 Q116,36 120,44 L130,60 Q134,68 142,68 L324,68 Q336,68 336,80 L336,288 Q336,300 324,300 Z"
                        fill={color.pinkDark}
                    />
                </svg>

                {/* LAYER 2 — icons */}
                <div
                    style={{
                        position: "absolute",
                        top: "4px",
                        left: 0,
                        right: 0,
                        zIndex: 2,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "flex-end",
                        gap: "18px",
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
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    gap: "4px",
                                    textDecoration: "none",
                                    transform: isHov
                                        ? `rotate(${rotations[i]}deg) translateY(-22px)`
                                        : `rotate(${rotations[i]}deg) translateY(0px)`,
                                    transition: "transform 0.25s ease",
                                    transformOrigin: "bottom center",
                                }}
                            >
                                {/* Label above icon */}
                                <span
                                    style={{
                                        fontFamily: font.system,
                                        fontSize: "10px",
                                        color: color.inkSecondary,
                                        whiteSpace: "nowrap",
                                    }}
                                >
                  {c.label}
                </span>

                                {/* Icon — 80px */}
                                {c.icon ? (
                                    <Image
                                        src={c.icon}
                                        alt=""
                                        width={80}
                                        height={80}
                                        style={{ objectFit: "contain", borderRadius: "18px" }}
                                    />
                                ) : (
                                    <div
                                        style={{
                                            width: "80px",
                                            height: "80px",
                                            borderRadius: "18px",
                                            backgroundColor: color.card,
                                            border: hairline(line.card),
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            overflow: "hidden",
                                            flexShrink: 0,
                                        }}
                                    >
                                        <PdfGlyph />
                                    </div>
                                )}
                            </a>
                        );
                    })}
                </div>

                {/* LAYER 3 — folder front face */}
                <svg
                    width="340" height="300" viewBox="0 0 340 300" fill="none"
                    style={{ position: "absolute", top: 0, left: 0, zIndex: 3, pointerEvents: "none" }}
                >
                    <rect x="4" y="72" width="332" height="228" rx="10" fill={color.pink}/>
                    <text
                        x="170" y="192"
                        textAnchor="middle"
                        fontSize="24"
                        fontFamily="Georgia, serif"
                        fontStyle="italic"
                        fill={color.ink}
                    >
                        Reach Out!
                    </text>
                </svg>
            </div>

            {/* Floating pill */}
            <button
                ref={buttonRef}
                aria-expanded={open}
                aria-controls="reach-out-links"
                onClick={() => setOpen((o) => !o)}
                className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-8"
                style={{
                    right: "40px",
                    zIndex: 50,
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    backgroundColor: color.ink,
                    color: color.cream,
                    border: "none",
                    borderRadius: "20px",
                    padding: "8px 16px",
                    cursor: "pointer",
                    fontFamily: font.body,
                    fontSize: "12px",
                    fontWeight: 300,
                    letterSpacing: "0.01em",
                    transition: "transform 0.2s ease",
                    transform: open ? "scale(0.97)" : "scale(1)",
                }}
            >
        <span
            aria-hidden="true"
            style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: color.pink,
                flexShrink: 0,
            }}
        />
                reach out
            </button>
        </>
    );
}