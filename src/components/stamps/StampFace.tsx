import Image from "next/image";
import { memo } from "react";

import type { Stamp } from "@/lib/content/schemas";
import { accent, color, font, transition } from "@/lib/theme";

const W = 130;
const H = 150;
const WINDOW = { x: 19, y: 18, w: 92, h: 56 };
const PHOTO_SIZES = `${WINDOW.w}px`;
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
    const { city, country, detail, season, photos: [cover] } = stamp;
    const { fill: stampColor, dark: darkColor } = accent[stamp.accent];
    const trim = active ? darkColor : color.rule;
    const label = active ? color.ink : color.inkSecondary;

    return (
        <div style={stretch
            ? { position: "relative", width: "100%", height: "100%" }
            : { position: "relative", width, height: (width * H) / W }}>
            <svg aria-hidden="true" className="stamp-fade" width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio={stretch ? "none" : undefined} fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="0" y="0" width={W} height={H} rx="4" fill={active ? stampColor : color.card}/>
                {PERFORATIONS}
                <rect x="8" y="8" width={W - 16} height={H - 16} fill="none" stroke={trim} strokeWidth="0.5"/>

                <text x={W / 2} y="90" textAnchor="middle" fontFamily={font.display} fontSize="14" fill={color.ink}>{city}</text>
                <text x={W / 2} y="102" textAnchor="middle" fontFamily={font.body} fontSize="7" letterSpacing="0.08em" fill={label}>{country.toUpperCase()}</text>
                <rect x="20" y="108" width={W - 40} height="0.5" fill={trim} opacity="0.6"/>
                <text x={W / 2} y="120" textAnchor="middle" fontFamily={font.body} fontSize="7.5" fill={label}>{detail}</text>
                <text x={W / 2} y="132" textAnchor="middle" fontFamily={font.body} fontSize="7" fill={label}>{season}</text>
            </svg>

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
                    style={{ objectFit: "cover", filter: active ? "none" : MUTED_PHOTO, transition: transition("filter", "settle") }}
                />
            </div>
        </div>
    );
}

export default memo(StampFace);