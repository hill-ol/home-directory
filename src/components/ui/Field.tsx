"use client";

import { color, font, hairline, line, radius, text } from "@/lib/theme";
import { capitalize } from "@/lib/strings";

export default function Field({
    name,
    label,
    hint,
    value,
    onChange,
    idPrefix = "field",
    multiline = false,
    rows = 6,
    type = "text",
    required = false,
    autoComplete,
}: {
    name: string;
    label?: string;
    hint?: string;
    value: string;
    onChange: (value: string) => void;
    idPrefix?: string;
    multiline?: boolean;
    rows?: number;
    type?: string;
    required?: boolean;
    autoComplete?: string;
}) {
    const id = `${idPrefix}-${name}`;

    const controlStyle: React.CSSProperties = {
        fontFamily: font.body,
        color: color.ink,
        backgroundColor: color.cream,
        border: hairline(line.card),
        borderRadius: radius.control,
        padding: "9px 11px",
        width: "100%",
        resize: multiline ? "vertical" : undefined,
    };

    return (
        <div>
            <label
                htmlFor={id}
                style={{
                    ...text.label,
                    color: color.inkSecondary,
                    display: "block",
                    marginBottom: "6px",
                }}
            >
                {label ?? capitalize(name)}{hint ? ` (${hint})` : ""}
            </label>

            {multiline ? (
                <textarea
                    id={id}
                    rows={rows}
                    required={required}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    style={controlStyle}
                />
            ) : (
                <input
                    id={id}
                    type={type}
                    required={required}
                    autoComplete={autoComplete}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    style={controlStyle}
                />
            )}
        </div>
    );
}