import FolderGlyph from "@/components/glyphs/FolderGlyph";
import Page from "@/components/ui/Page";
import { color, text } from "@/lib/theme";

export default function Loading() {
    return (
        <Page variant="centered">
            <div
                className="loading-pulse"
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "20px" }}
            >
                <div style={{ opacity: 0.5 }}>
                    <FolderGlyph width={64} />
                </div>
                <div style={{ ...text.label, color: color.inkSecondary }}>loading</div>
            </div>
        </Page>
    );
}
