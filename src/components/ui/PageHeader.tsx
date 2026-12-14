import { color, text } from "@/lib/theme";

/**
 * The display heading and lead paragraph that open a column page.
 *
 * The heading was hand-rolled on four pages with the same
 * `clamp(32px, 5vw, 52px)` and the same letter spacing, which is exactly the
 * kind of repetition that drifts one page at a time.
 */
export default function PageHeader({
    title,
    children,
}: {
    title: string;
    /** The lead paragraph under the heading. */
    children?: React.ReactNode;
}) {
    return (
        <div style={{ marginBottom: "56px" }}>
            <h1 style={{
                ...text.heading,
                fontSize: "clamp(36px, 5vw, 56px)",
                color: color.ink,
                lineHeight: 1.1,
                margin: children ? "0 0 16px 0" : 0,
            }}>{title}</h1>

            {children && (
                <p style={{
                    ...text.body,
                    color: color.inkSecondary,
                    margin: 0,
                }}>{children}</p>
            )}
        </div>
    );
}
