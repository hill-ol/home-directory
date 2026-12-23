import type { CSSProperties, ReactNode } from "react";
import SectionLabel from "@/components/ui/SectionLabel";
import { color, hairline, line, text } from "@/lib/theme";

export type Fact = { label: string; value: ReactNode; muted?: boolean; wide?: boolean };

export default function FactList({
    facts,
    variant = "grid",
    showLabels = true,
    style,
}: {
    facts: Fact[];
    variant?: "grid" | "rows";
    showLabels?: boolean;
    style?: CSSProperties;
}) {
    const rows = variant === "rows";

    return (
        <dl style={{ margin: 0, ...(rows ? {} : { display: "flex", flexWrap: "wrap", gap: "20px 32px" }), ...style }}>
            {facts.map(({ label, value, muted, wide }) => (
                <div
                    key={label}
                    style={rows ? { padding: "8px 0", borderBottom: hairline(line.card) } : wide ? { flexBasis: "100%" } : undefined}
                >
                    {showLabels ? (
                        <SectionLabel as="dt" style={{ marginBottom: "4px" }}>{label}</SectionLabel>
                    ) : (
                        <dt className="sr-only">{label}</dt>
                    )}
                    <dd style={{ ...text.meta, color: muted ? color.inkSecondary : color.ink, margin: 0 }}>
                        {value}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
