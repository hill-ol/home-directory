import { color } from "@/lib/theme";

export default function Page({
    variant = "column",
    maxWidth = "900px",
    children,
}: {
    variant?: "column" | "centered";
    maxWidth?: string;
    children: React.ReactNode;
}) {
    if (variant === "centered") {
        return (
            <main style={{
                minHeight: "100vh",
                backgroundColor: color.cream,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "80px 24px",
            }}>
                {children}
            </main>
        );
    }

    return (
        <main style={{
            minHeight: "100vh",
            backgroundColor: color.cream,
            paddingTop: "80px",
            paddingBottom: "96px",
        }}>
            <div style={{ maxWidth, margin: "0 auto", padding: "0 24px" }}>
                {children}
            </div>
        </main>
    );
}