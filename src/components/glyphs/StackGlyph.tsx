import { color } from "@/lib/theme";

export default function StackGlyph({
    path,
    hex,
    size,
    active = false,
}: {
    path: string;
    hex: string;
    size: number;
    active?: boolean;
}) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width={size}
            height={size}
            fill={active ? hex : color.inkMuted}
            style={{ transition: "fill 0.2s ease" }}
        >
            <path d={path} />
        </svg>
    );
}