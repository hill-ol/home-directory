import type { ComponentPropsWithoutRef } from "react";
import { color, font, hairline, line, radius, size } from "@/lib/theme";

type Variant = "primary" | "quiet";
type Size = "sm" | "md";

const SIZES: Record<Size, { fontSize: string; padding: string }> = {
    sm: { fontSize: size.label, padding: "8px 14px" },
    md: { fontSize: size.meta, padding: "10px 16px" },
};

export default function Button({
    type = "button",
    variant = "primary",
    size = "sm",
    disabled,
    style,
    ...rest
}: ComponentPropsWithoutRef<"button"> & {
    variant?: Variant;
    size?: Size;
}) {
    const { fontSize, padding } = SIZES[size];

    const palette =
        variant === "primary"
            ? {
                color: color.cream,
                backgroundColor: color.ink,
                border: "none",
            }
            : {
                color: color.inkSecondary,
                backgroundColor: "transparent",
                border: hairline(line.pill),
            };

    return (
        <button
            type={type}
            disabled={disabled}
            style={{
                fontFamily: font.body,
                fontSize,
                borderRadius: radius.control,
                padding,
                cursor: disabled ? "default" : "pointer",
                opacity: disabled ? 0.4 : 1,
                ...palette,
                ...style,
            }}
            {...rest}
        />
    );
}