"use client";

import { ArrowDown } from "lucide-react";
import Image from "next/image";
import { useState, type CSSProperties } from "react";

import { useContent } from "@/components/ContentProvider";
import Postcard, { type PostcardOrigin } from "@/components/stamps/Postcard";
import StampFace from "@/components/stamps/StampFace";
import { buttonReset, stampShadow } from "@/components/stamps/styles";
import TextIcon from "@/components/ui/TextIcon";
import type { Stamp } from "@/content/stamps";
import { color, font } from "@/lib/theme";

const SCATTER = { width: "320px", height: "440px" } as const;
const LIFT = "rotate(0deg) scale(1.05)";

function Hint({ style }: { style?: CSSProperties }) {
    return (
        <p style={{ fontFamily: font.system, fontSize: "11px", color: color.inkSecondary, margin: 0, ...style }}>
            open a postcard<TextIcon icon={ArrowDown} side="after" />
        </p>
    );
}

function originOf(element: HTMLElement): PostcardOrigin {
    const rect = element.getBoundingClientRect();
    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        width: element.offsetWidth,
        height: element.offsetHeight,
    };
}

export default function PassportStamps({ variant }: { variant: "desktop" | "mobile" }) {
    const { stamps } = useContent();
    const [active, setActive] = useState<string | null>(null);
    const [open, setOpen] = useState<{ stamp: Stamp; origin: PostcardOrigin } | null>(null);
    const [away, setAway] = useState<string | null>(null);

    const openStamp = (stamp: Stamp, element: HTMLElement) => {
        setOpen({ stamp, origin: originOf(element) });
        setActive(null);
        setAway(stamp.city);
    };

    const postcard = (
        <Postcard
            stamp={open?.stamp ?? null}
            origin={open?.origin ?? null}
            onClose={() => setOpen(null)}
            onExitComplete={() => setAway(null)}
        />
    );

    if (variant === "mobile") {
        return (
            <>
                <Hint style={{ marginBottom: "12px" }} />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    {stamps.map((stamp) => (
                        <button
                            key={stamp.city}
                            type="button"
                            aria-label={`${stamp.city}, ${stamp.season}. Open postcard`}
                            onClick={(event) => openStamp(stamp, event.currentTarget)}
                            style={{
                                ...buttonReset,
                                backgroundColor: stamp.color,
                                borderRadius: "6px",
                                padding: "8px 8px 12px",
                                display: "flex",
                                flexDirection: "column",
                                gap: "2px",
                                opacity: away === stamp.city ? 0 : 1,
                            }}
                        >
                            {stamp.photos?.[0] && (
                                <div style={{ position: "relative", aspectRatio: "4 / 3", borderRadius: "4px", overflow: "hidden", marginBottom: "8px" }}>
                                    <Image src={stamp.photos[0].src} alt="" fill sizes="45vw" style={{ objectFit: "cover" }} />
                                </div>
                            )}
                            <span style={{ fontFamily: font.display, fontStyle: "italic", fontSize: "14px", color: color.ink, padding: "0 4px" }}>{stamp.city}</span>
                            <span style={{ fontFamily: font.system, fontSize: "10px", color: color.ink, padding: "0 4px" }}>{stamp.season}</span>
                        </button>
                    ))}
                </div>
                {postcard}
            </>
        );
    }

    return (
        <>
            <Hint style={{ paddingLeft: stamps[0]?.left, marginBottom: "16px" }} />
            <div style={{ position: "relative", ...SCATTER }}>
                {stamps.map((stamp) => {
                    const isActive = active === stamp.city;
                    return (
                        <button
                            key={stamp.city}
                            type="button"
                            aria-label={`${stamp.city}, ${stamp.country}. ${stamp.detail}, ${stamp.season}. Open postcard`}
                            onClick={(event) => openStamp(stamp, event.currentTarget)}
                            onPointerEnter={() => setActive(stamp.city)}
                            onPointerLeave={() => setActive(null)}
                            onFocus={() => setActive(stamp.city)}
                            onBlur={() => setActive(null)}
                            style={{
                                ...buttonReset,
                                position: "absolute",
                                top: stamp.top,
                                left: stamp.left,
                                transform: isActive ? LIFT : `rotate(${stamp.rotation})`,
                                transition: "transform 0.25s ease, filter 0.25s ease",
                                filter: isActive ? stampShadow.lifted : stampShadow.rest,
                                zIndex: isActive ? 10 : 1,
                                opacity: away === stamp.city ? 0 : 1,
                            }}
                        >
                            <StampFace stamp={stamp} active={isActive} />
                        </button>
                    );
                })}
                {postcard}
            </div>
        </>
    );
}
