import Link from "next/link";
import { color } from "@/lib/theme";

// Hover comes from a class because this renders in server components, where hover.ts handlers cannot run.
export default function InlineLink({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <Link
            href={href}
            className="hover:underline"
            style={{ color: color.pinkText, textUnderlineOffset: "4px" }}
        >
            {children}
        </Link>
    );
}
