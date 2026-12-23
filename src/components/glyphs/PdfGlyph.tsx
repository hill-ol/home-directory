import { color, font, line } from "@/lib/theme";

export default function PdfGlyph({ width }: { width: number }) {
    return (
        <svg
            aria-hidden="true"
            width={width}
            height={Math.round((width * 52) / 44)}
            viewBox="0 0 44 52"
            fill="none"
            style={{ display: "block" }}
        >
            <rect x="2" y="2" width="40" height="48" rx="4" fill={color.white} stroke={line.card} strokeWidth="0.5" />
            <path d="M30,2 L42,14 L30,14 Z" fill={color.cream} stroke={line.card} strokeWidth="0.5" />
            <rect x="8" y="20" width="20" height="1.5" rx="1" fill={line.tile} />
            <rect x="8" y="24" width="16" height="1.5" rx="1" fill={line.tile} />
            <text x="22" y="34" textAnchor="middle" fontSize="9" fontFamily={font.body} fill={color.pinkText}>
                PDF
            </text>
        </svg>
    );
}