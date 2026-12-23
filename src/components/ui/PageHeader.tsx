import { color, text } from "@/lib/theme";

export default function PageHeader({
    title,
    children,
}: {
    title: string;
    children?: React.ReactNode;
}) {
    return (
        <div style={{ marginBottom: "56px" }}>
            <h1 style={{
                ...text.h1,
                color: color.ink,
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