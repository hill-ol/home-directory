import { color, text } from "@/lib/theme";

export default function StatusText({ children }: { children: React.ReactNode }) {
    return (
        <span role="status" style={{ ...text.label, lineHeight: 1.5, color: color.inkSecondary }}>
            {children}
        </span>
    );
}
