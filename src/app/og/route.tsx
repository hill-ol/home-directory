import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import FolderGlyph from "@/components/glyphs/FolderGlyph";
import { content } from "@/lib/content";
import { introInline } from "@/lib/content/bio-text";
import { color } from "@/lib/theme";

export const dynamic = "force-static";

const font = (file: string) => readFile(join(process.cwd(), "src/fonts", file));

export async function GET() {
    const { bio } = content;
    const [gloock, publicSans] = await Promise.all([
        font("Gloock-Regular.ttf"),
        font("PublicSans-Regular.ttf"),
    ]);

    return new ImageResponse(
        (
            <div
                style={{
                    width: "1200px",
                    height: "630px",
                    backgroundColor: color.cream,
                    display: "flex",
                    alignItems: "center",
                    padding: "0 112px",
                    position: "relative",
                }}
            >
                <div style={{
                    position: "absolute",
                    right: "80px",
                    top: "50%",
                    marginTop: "-146px",
                    display: "flex",
                }}>
                    <FolderGlyph width={360} />
                </div>

                <div style={{
                    position: "absolute",
                    right: "360px",
                    top: "40px",
                    display: "flex",
                    opacity: 0.2,
                }}>
                    <FolderGlyph width={120} />
                </div>

                <div style={{ display: "flex", flexDirection: "column", maxWidth: "580px" }}>

                    <div style={{
                        width: "40px",
                        height: "4px",
                        backgroundColor: color.pink,
                        borderRadius: "2px",
                        marginBottom: "32px",
                    }} />

                    <div style={{
                        fontSize: "100px",
                        fontWeight: 400,
                        color: color.ink,
                        lineHeight: 1,
                        letterSpacing: "-1px",
                        marginBottom: "24px",
                        fontFamily: "Gloock",
                    }}>
                        {bio.name}
                    </div>

                    <div style={{
                        fontSize: "28px",
                        color: color.inkSecondary,
                        lineHeight: 1.4,
                        fontFamily: "Public Sans",
                        fontWeight: 400,
                        marginBottom: "40px",
                    }}>
                        {introInline(bio)}
                    </div>

                    <div style={{ display: "flex", gap: "10px" }}>
                        {["TypeScript", "Next.js", "Java", "Python"].map(tag => (
                            <div key={tag} style={{
                                fontSize: "16px",
                                color: color.inkSecondary,
                                border: "1.5px solid rgba(28,25,23,0.14)",
                                borderRadius: "40px",
                                padding: "6px 18px",
                                fontFamily: "Public Sans",
                            }}>
                                {tag}
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        ),
        {
            width: 1200,
            height: 630,
            fonts: [
                { name: "Gloock", data: gloock, weight: 400, style: "normal" },
                { name: "Public Sans", data: publicSans, weight: 400, style: "normal" },
            ],
        }
    );
}