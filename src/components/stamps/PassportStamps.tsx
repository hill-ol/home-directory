"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";

import { useContent } from "@/components/providers/ContentProvider";
import Postcard, { type PostcardOrigin } from "@/components/stamps/Postcard";
import StampFace from "@/components/stamps/StampFace";
import { stampShadow } from "@/components/stamps/styles";
import { buttonReset } from "@/lib/styles";
import type { Stamp } from "@/lib/content/schemas";
import { color, radius, size, text } from "@/lib/theme";
import { placementOf } from "@/lib/stamp-layout";

const SCATTER = { width: "320px", height: "440px" } as const;
const LIFT = "rotate(0deg) scale(1.05)";

function Hint({ style }: { style?: CSSProperties }) {
    return (
        <p style={{ ...text.label, color: color.inkSecondary, margin: 0, ...style }}>
            open a postcard
        </p>
    );
}

function stampLabel({ city, country, detail, season }: Stamp): string {
    return `${city}, ${country}. ${detail}, ${season}. Open postcard`;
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
                            aria-label={stampLabel(stamp)}
                            onClick={(event) => openStamp(stamp, event.currentTarget)}
                            style={{
                                ...buttonReset,
                                backgroundColor: stamp.color,
                                borderRadius: radius.card,
                                padding: "8px 8px 12px",
                                display: "flex",
                                flexDirection: "column",
                                gap: "2px",
                                opacity: away === stamp.city ? 0 : 1,
                            }}
                        >
                            {stamp.photos?.[0] && (
                                <div style={{ position: "relative", aspectRatio: "4 / 3", borderRadius: radius.small, overflow: "hidden", marginBottom: "8px" }}>
                                    <Image src={stamp.photos[0].src} alt="" fill sizes="45vw" style={{ objectFit: "cover" }} />
                                </div>
                            )}
                            <span style={{ ...text.heading, fontSize: size.body, color: color.ink, padding: "0 4px" }}>{stamp.city}</span>
                            <span style={{ ...text.label, color: color.ink, padding: "0 4px" }}>{stamp.season}</span>
                        </button>
                    ))}
                </div>
                {postcard}
            </>
        );
    }

    return (
        <>
            <Hint style={{ paddingLeft: stamps[0] && placementOf(stamps[0].city).left, marginBottom: "16px" }} />
            <div style={{ position: "relative", ...SCATTER }}>
                {stamps.map((stamp) => {
                    const isActive = active === stamp.city;
                    const at = placementOf(stamp.city);
                    return (
                        <button
                            key={stamp.city}
                            type="button"
                            aria-label={stampLabel(stamp)}
                            onClick={(event) => openStamp(stamp, event.currentTarget)}
                            onPointerEnter={() => setActive(stamp.city)}
                            onPointerLeave={() => setActive(null)}
                            onFocus={() => setActive(stamp.city)}
                            onBlur={() => setActive(null)}
                            style={{
                                ...buttonReset,
                                position: "absolute",
                                top: at.top,
                                left: at.left,
                                transform: isActive ? LIFT : `rotate(${at.rotation}deg)`,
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