import Image from "next/image";
import { memo } from "react";

import type { Stamp } from "@/content/stamps";
import { color, font, line } from "@/lib/theme";

const W = 130;
const H = 150;
const WINDOW = { x: 19, y: 18, w: 92, h: 56 };
const PHOTO_SIZES = `${WINDOW.w}px`;
const FADE = { transition: "fill 0.3s ease, stroke 0.3s ease, filter 0.3s ease" };
const MUTED_PHOTO = "grayscale(1) sepia(0.25) brightness(1.08) contrast(0.85)";

const PERFORATION_STEP = 9;
const PERFORATION_R = 3.5;
const PERFORATIONS = (() => {
    const along = (count: number) => Array.from({ length: count }, (_, i) => 6 + i * PERFORATION_STEP);
    const points = [
        ...along(14).flatMap((x) => [[x, 0], [x, H]]),
        ...along(15).flatMap((y) => [[0, y], [W, y]]),
    ];
    return points.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={PERFORATION_R} fill={color.cream} />
    ));
})();

const OAKLAND_CABLES = [
    { tower: 24, ends: [4, 14, 34, 44] },
    { tower: 67, ends: [48, 58, 78, 88] },
];

function LandmarkShapes({ city, fill, bg }: { city: string; fill: string; bg: string }) {
    if (city === "London") return (
        <>
            <rect x="38" y="8"  width="16" height="40" fill={fill} style={FADE}/>
            <polygon points="38,8 46,2 54,8" fill={fill} style={FADE}/>
            <rect x="44" y="0" width="4" height="8" fill={fill} style={FADE}/>
            <circle cx="46" cy="22" r="6" fill={bg} stroke={fill} strokeWidth="1.5" style={FADE}/>
            <line x1="46" y1="22" x2="46" y2="17" stroke={fill} strokeWidth="1" style={FADE}/>
            <line x1="46" y1="22" x2="50" y2="22" stroke={fill} strokeWidth="1" style={FADE}/>
            <rect x="32" y="48" width="28" height="6" fill={fill} style={FADE}/>
            <rect x="43" y="34" width="6" height="8" fill={bg} stroke={fill} strokeWidth="0.5" style={FADE}/>
            <rect x="0" y="54" width="92" height="1.5" fill={fill} opacity="0.3" style={FADE}/>
        </>
    );

    if (city === "Oakland") return (
        <>
            <rect x="0" y="44" width="92" height="8" fill={fill} opacity="0.15" style={FADE}/>
            <rect x="0" y="36" width="92" height="3" fill={fill} style={FADE}/>
            <rect x="22" y="14" width="5" height="28" fill={fill} style={FADE}/>
            <rect x="65" y="14" width="5" height="28" fill={fill} style={FADE}/>
            {OAKLAND_CABLES.flatMap(({ tower, ends }) => ends.map((x2) => (
                <line key={`${tower}-${x2}`} x1={tower} y1="14" x2={x2} y2="38" stroke={fill} strokeWidth="0.8" style={FADE}/>
            )))}
            <polygon points="22,14 24,8 29,14" fill={fill} style={FADE}/>
            <polygon points="65,14 67,8 72,14" fill={fill} style={FADE}/>
        </>
    );

    if (city === "Budapest") return (
        <>
            <ellipse cx="46" cy="26" rx="12" ry="14" fill={fill} style={FADE}/>
            <rect x="44" y="6" width="4" height="12" fill={fill} style={FADE}/>
            <polygon points="44,10 46,4 48,10" fill={fill} style={FADE}/>
            <rect x="14" y="34" width="64" height="16" fill={fill} style={FADE}/>
            <rect x="4"  y="38" width="14" height="12" fill={fill} style={FADE}/>
            <rect x="74" y="38" width="14" height="12" fill={fill} style={FADE}/>
            <polygon points="4,38 11,28 18,38"  fill={fill} style={FADE}/>
            <polygon points="74,38 81,28 88,38" fill={fill} style={FADE}/>
            {[22, 32, 42, 52, 62].map((x) => (
                <rect key={x} x={x} y="38" width="5" height="8" fill={bg} stroke={fill} strokeWidth="0.5" style={FADE}/>
            ))}
            <rect x="0" y="52" width="92" height="3" fill={fill} opacity="0.2" style={FADE}/>
        </>
    );

    return (
        <>
            <rect x="36" y="6" width="20" height="22" fill={fill} opacity="0.15" stroke={fill} strokeWidth="1.2" style={FADE}/>
            <polygon points="46,10 40,20 52,20" fill={fill} style={FADE}/>
            <text x="46" y="26" textAnchor="middle" fontFamily="monospace" fontSize="5" fill={fill} fontWeight="bold" style={FADE}>CITGO</text>
            <rect x="44" y="28" width="3" height="22" fill={fill} style={FADE}/>
            <rect x="0" y="50" width="92" height="2" fill={fill} opacity="0.3" style={FADE}/>
        </>
    );
}

const pct = (part: number, whole: number) => `${(part / whole) * 100}%`;

function StampFace({
    stamp,
    active,
    width = W,
    stretch = false,
}: {
    stamp: Stamp;
    active: boolean;
    width?: number;
    stretch?: boolean;
}) {
    const { city, country, detail, season, color: stampColor, darkColor, photos } = stamp;
    const cover = photos?.[0];
    const accent = active ? darkColor : color.rule;
    const text = active ? color.ink : color.inkSecondary;
    const wash = active ? `${stampColor}60` : line.wash;

    return (
        <div style={stretch
            ? { position: "relative", width: "100%", height: "100%" }
            : { position: "relative", width, height: (width * H) / W }}>
            <svg aria-hidden="true" width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio={stretch ? "none" : undefined} fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="0" y="0" width={W} height={H} rx="4" fill={active ? stampColor : color.card} style={FADE}/>
                {PERFORATIONS}
                <rect x="8" y="8" width={W - 16} height={H - 16} fill="none" stroke={accent} strokeWidth="0.5" style={FADE}/>

                {!cover && (
                    <g transform={`translate(${WINDOW.x},${WINDOW.y})`}>
                        <rect width={WINDOW.w} height={WINDOW.h} fill={wash} style={FADE}/>
                        <LandmarkShapes city={city} fill={accent} bg={wash} />
                    </g>
                )}

                <text x={W / 2} y="90" textAnchor="middle" fontFamily={`${font.display}, Georgia, serif`} fontStyle="italic" fontSize="14" fill={color.ink}>{city}</text>
                <text x={W / 2} y="102" textAnchor="middle" fontFamily={font.system} fontSize="7" letterSpacing="0.08em" fill={text} style={FADE}>{country.toUpperCase()}</text>
                <rect x="20" y="108" width={W - 40} height="0.5" fill={accent} opacity="0.6"/>
                <text x={W / 2} y="120" textAnchor="middle" fontFamily={font.system} fontSize="7.5" fill={text} style={FADE}>{detail}</text>
                <text x={W / 2} y="132" textAnchor="middle" fontFamily={font.system} fontSize="7" fill={text} style={FADE}>{season}</text>
            </svg>

            {cover && (
                <div style={{
                    position: "absolute",
                    left: pct(WINDOW.x, W),
                    top: pct(WINDOW.y, H),
                    width: pct(WINDOW.w, W),
                    height: pct(WINDOW.h, H),
                    overflow: "hidden",
                }}>
                    <Image
                        src={cover.src}
                        alt=""
                        fill
                        sizes={PHOTO_SIZES}
                        style={{ objectFit: "cover", filter: active ? "none" : MUTED_PHOTO, ...FADE }}
                    />
                </div>
            )}
        </div>
    );
}

export default memo(StampFace);
