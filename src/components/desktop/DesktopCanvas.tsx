import type { ReactNode } from "react";
import { color } from "@/lib/theme";
import { MENU_BAR_CLEARANCE } from "@/lib/desktop-layout";

export default function DesktopCanvas({ children, after }: { children: ReactNode; after?: ReactNode }) {
    return (
        <main
            className="hidden md:block"
            style={{
                minHeight: "100vh",
                backgroundColor: color.cream,
                position: "relative",
                overflow: "hidden",
            }}
        >
            <div
                style={{
                    minHeight: "100vh",
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    paddingTop: `${MENU_BAR_CLEARANCE}px`,
                }}
            >
                {children}
            </div>
            {after}
        </main>
    );
}
