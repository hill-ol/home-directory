import type { ReactNode, Ref } from "react";
import { color } from "@/lib/theme";
import { MENU_BAR_CLEARANCE } from "@/lib/desktop-layout";

/*
 * The desktop homepage's canvas, shared with /studio/desktop so the editor
 * always matches what it arranges. Icons inside are positioned against the
 * inner div; `after` sits outside it, for the context menu or a toolbar.
 */
export default function DesktopCanvas({
    children,
    after,
    canvasRef,
}: {
    children: ReactNode;
    after?: ReactNode;
    canvasRef?: Ref<HTMLDivElement>;
}) {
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
                ref={canvasRef}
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
