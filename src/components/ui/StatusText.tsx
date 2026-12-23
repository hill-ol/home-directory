import { color, text } from "@/lib/theme";

export default function StatusText({
    tone = "neutral",
    size = "sm",
    children,
}: {
    tone?: "neutral" | "error";
    size?: "sm" | "md";
    children: React.ReactNode;
}) {
    const isError = tone === "error";

    return (
        <span
            role={isError ? "alert" : "status"}
            className={children ? undefined : "sr-only"}
            style={{
                ...(size === "md" ? text.meta : { ...text.label, lineHeight: 1.5 }),
                color: isError ? color.pinkText : color.inkSecondary,
            }}
        >
            {children}
        </span>
    );
}