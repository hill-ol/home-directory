"use client";

import { ArrowRight } from "lucide-react";
import TextIcon from "@/components/ui/TextIcon";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import PassportStamps from "@/components/PassportStamps";
import SectionLabel from "@/components/SectionLabel";
import { useContent } from "@/components/ContentProvider";
import { accentText, hoverSwapChild } from "@/lib/hover";
import { color, font, hairline, line } from "@/lib/theme";


/*
 * Rendered twice, on two different backgrounds: inside the pink terminal and
 * again in the footer on cream. It inherits its color so each caller can pick
 * one that is readable where it actually sits.
 */
function UptimeCounter() {
    const { bio } = useContent();
    const [uptime, setUptime] = useState("");
    useEffect(() => {
        const start = new Date(bio.uptimeStart);
        const update = () => {
            const now = new Date();
            const diff = now.getTime() - start.getTime();
            const years  = Math.floor(diff / (365.25 * 24 * 3600 * 1000));
            const months = Math.floor((diff % (365.25 * 24 * 3600 * 1000)) / (30.44 * 24 * 3600 * 1000));
            const days   = Math.floor((diff % (30.44 * 24 * 3600 * 1000)) / (24 * 3600 * 1000));
            setUptime(`${years} years, ${months} months, ${days} days`);
        };
        update();
        const id = setInterval(update, 1000);
        return () => clearInterval(id);
    }, [bio.uptimeStart]);
    return <span>{uptime}</span>;
}

function TypewriterText({ text, delay = 800 }: { text: string; delay?: number }) {
    const [displayed, setDisplayed] = useState("");
    const [done, setDone] = useState(false);
    const indexRef = useRef(0);

    useEffect(() => {
        const timeout = setTimeout(() => {
            const interval = setInterval(() => {
                if (indexRef.current < text.length) {
                    setDisplayed(text.slice(0, indexRef.current + 1));
                    indexRef.current++;
                } else {
                    setDone(true);
                    clearInterval(interval);
                }
            }, 55);
            return () => clearInterval(interval);
        }, delay);
        return () => clearTimeout(timeout);
    }, [text, delay]);

    return (
        <span>
            {displayed}
            {!done && (
                <span style={{
                    display: "inline-block",
                    width: "1px",
                    height: "12px",
                    backgroundColor: "rgba(255,255,255,0.8)",
                    marginLeft: "2px",
                    verticalAlign: "middle",
                    animation: "blink 1s step-end infinite",
                }}/>
            )}
        </span>
    );
}

export default function ReadmePage() {
    const { contactLinks, readme, stamps, readmeHeading: heading } = useContent();
    const { bioParagraphs, currently, neofetch, lastModified } = readme;
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
        >
            <style>{`
                @keyframes blink {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0; }
                }
                @keyframes cursor-blink {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0; }
                }
            `}</style>

            <main style={{ minHeight: "100vh", backgroundColor: color.cream }}>

                {/* HERO */}
                <div className="grid md:grid-cols-[2fr_3fr]" style={{ minHeight: "100vh" }}>

                    {/* Left — full bleed photo, desktop only */}
                    <div className="hidden md:block" style={{ position: "relative", minHeight: "100vh" }}>
                        <Image
                            src="/readme/Headshot.jpg"
                            alt="Olivia Hill"
                            fill
                            sizes="(min-width: 768px) 40vw, 100vw"
                            style={{ objectFit: "cover", objectPosition: "center top" }}
                            priority
                        />
                    </div>

                    {/* Right — bio + stamps */}
                    <div
                        className="flex flex-col justify-center"
                        style={{ padding: "120px 56px 80px 56px", gap: "20px" }}
                    >
                        {/* Mobile photo */}
                        <div className="flex md:hidden justify-center" style={{ marginBottom: "8px" }}>
                            <div style={{
                                width: "100px", height: "100px",
                                borderRadius: "50%", overflow: "hidden",
                                backgroundColor: color.surfaceSunken,
                                border: "3px solid white",
                                boxShadow: "0 2px 12px rgba(28,25,23,0.10)",
                                position: "relative", flexShrink: 0,
                            }}>
                                <Image src="/readme/Headshot.jpg" alt="Olivia Hill" fill sizes="100px" style={{ objectFit: "cover", objectPosition: "center top" }}/>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2" style={{ gap: "48px", alignItems: "start" }}>
                            {/* Bio */}
                            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                                <SectionLabel tone="accent">readme.md</SectionLabel>
                                <h1 style={{ fontFamily: font.display, fontSize: "clamp(32px, 4vw, 52px)", fontWeight: 400, color: color.ink, lineHeight: 1.05, letterSpacing: "-0.02em", margin: 0 }}>{heading}</h1>
                                {bioParagraphs.map(paragraph => (
                                    <p key={paragraph.slice(0, 24)} style={{ fontFamily: font.body, fontSize: "13px", fontWeight: 300, color: color.inkSecondary, lineHeight: 1.8, margin: 0 }}>
                                        {paragraph}
                                    </p>
                                ))}
                                <Link href="/coursework" style={{ display: "inline-block", alignSelf: "flex-start", padding: "13px 0", margin: "-9px 0 -13px", fontFamily: font.system, fontSize: "11px", color: color.inkSecondary, textDecoration: "none", transition: "color 0.2s ease" }}
                                      {...accentText}
                                >view coursework<TextIcon icon={ArrowRight} side="after" /></Link>
                            </div>

                            {/* Passport stamps — desktop only */}
                            <div className="hidden md:block" style={{ paddingTop: "40px" }}>
                                <PassportStamps />
                            </div>
                        </div>

                        {/* Passport stamps — mobile */}
                        <div className="block md:hidden">
                            <SectionLabel style={{ marginBottom: "16px", marginTop: "8px" }}>global scholar</SectionLabel>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                                {stamps.map(stamp => (
                                    <div key={stamp.city} style={{ backgroundColor: stamp.color, borderRadius: "6px", padding: "12px", display: "flex", flexDirection: "column", gap: "2px" }}>
                                        <div style={{ fontFamily: font.display, fontStyle: "italic", fontSize: "14px", color: color.ink }}>{stamp.city}</div>
                                        <div style={{ fontFamily: font.system, fontSize: "10px", color: color.ink }}>{stamp.season}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* NEOFETCH */}
                <div style={{ padding: "64px 0", borderTop: hairline(line.divider) }}>
                    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "0 24px" }}>
                        {/*
                          * The terminal runs on pinkText rather than pinkDark.
                          * On pinkDark even pure white was 2.90:1; here plain
                          * white text is 8.93:1 and every dimmed row clears AA.
                          */}
                        <div style={{ backgroundColor: color.pinkText, borderRadius: "10px", overflow: "hidden" }}>
                            <div style={{ padding: "8px 14px", backgroundColor: "rgba(0,0,0,0.15)", display: "flex", alignItems: "center", gap: "6px" }}>
                                {["#FF5F57","#FEBC2E","#28C840"].map(c => (
                                    <div key={c} style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: c, opacity: 0.85 }}/>
                                ))}
                                <span style={{ fontFamily: "monospace", fontSize: "10px", color: "rgba(255,255,255,0.6)", marginLeft: "8px" }}>
                                    olivia@northeastern ~ neofetch
                                </span>
                            </div>
                            <div className="grid md:grid-cols-2" style={{ padding: "20px 24px", gap: "5px 40px" }}>
                                {neofetch.map(({ key, value, kind }) => (
                                    <div key={key} style={{ fontFamily: "monospace", fontSize: "12px", color: "rgba(255,255,255,0.9)", display: "flex", gap: "8px" }}>
                                        {/* 0.65 is the dimmest this can go and still clear 4.5:1. */}
                                        <span style={{ minWidth: "80px", color: "rgba(255,255,255,0.65)" }}>{key}</span>
                                        {kind === "uptime" ? (
                                            <UptimeCounter />
                                        ) : kind === "typewriter" ? (
                                            <TypewriterText text={value} delay={600} />
                                        ) : (
                                            <span>{value}</span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* CURRENTLY */}
                <div style={{ padding: "0 0 64px" }}>
                    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "0 24px" }}>
                        <SectionLabel size="13px" style={{ marginBottom: "24px" }}>currently</SectionLabel>
                        <div className="grid grid-cols-2 md:grid-cols-3" style={{ border: hairline(line.tile), borderRadius: "8px", overflow: "hidden" }}>
                            {currently.map(({ field, value }) => (
                                <div key={field} style={{ padding: "20px 22px", borderRight: hairline(line.tile), borderBottom: hairline(line.tile), backgroundColor: color.cream }}>
                                    <div style={{ fontFamily: "monospace", fontSize: "10px", color: color.pinkText, letterSpacing: "0.04em", marginBottom: "6px" }}>{field}</div>
                                    <div style={{ fontFamily: font.body, fontSize: "13px", fontWeight: 300, color: color.ink, lineHeight: 1.4 }}>
                                        {value}
                                        {field === "building" && (
                                            <span style={{
                                                display: "inline-block",
                                                width: "1.5px",
                                                height: "15px",
                                                backgroundColor: color.pink,
                                                marginLeft: "2.2px",
                                                verticalAlign: "-1.5px",
                                                animation: "cursor-blink 1s step-end infinite",
                                            }}/>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* CONTACT */}
                <div style={{ borderTop: hairline(line.divider), padding: "48px 0 64px" }}>
                    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "0 24px" }}>
                        <SectionLabel size="13px" style={{ marginBottom: "24px" }}>contact</SectionLabel>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                            {contactLinks.map(({ label, href, display, external }) => (
                                <a key={label} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}
                                   style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: hairline(line.divider), textDecoration: "none" }}
                                   {...hoverSwapChild(".cv", { color: color.ink }, { color: color.pinkText })}
                                >
                                    <span style={{ fontFamily: "monospace", fontSize: "11px", color: color.inkSecondary, minWidth: "80px" }}>{label}</span>
                                    <span className="cv" style={{ fontFamily: font.system, fontSize: "12px", color: color.pinkText, transition: "color 0.2s ease" }}>
                                        {display}<TextIcon icon={ArrowRight} side="after" />
                                    </span>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                {/* FOOTER */}
                <div style={{ borderTop: hairline(line.divider), padding: "16px 0" }}>
                    <div className="flex-col items-start gap-1 md:flex-row md:items-center" style={{ maxWidth: "860px", margin: "0 auto", padding: "0 24px", display: "flex", justifyContent: "space-between" }}>
                        <span style={{ fontFamily: "monospace", fontSize: "10px", color: color.inkSecondary }}>last modified: {lastModified}</span>
                        <span style={{ fontFamily: "monospace", fontSize: "10px", color: color.inkSecondary }}>uptime: <UptimeCounter /></span>
                    </div>
                </div>
                <div aria-hidden="true" className="h-20 md:hidden" />

            </main>
        </motion.div>
    );
}