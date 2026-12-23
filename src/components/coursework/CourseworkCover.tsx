"use client";

import CourseworkEmblem from "@/components/coursework/CourseworkEmblem";
import type { CourseworkVariant } from "@/components/coursework/semester";
import { useContent } from "@/components/providers/ContentProvider";
import { jointMajors } from "@/lib/content/bio-text";
import { color, text } from "@/lib/theme";

export default function CourseworkCover({ variant }: { variant: CourseworkVariant }) {
    const { bio } = useContent();
    const isDesktop = variant === "desktop";

    return (
        <div
            style={{
                height: isDesktop ? "100%" : undefined,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: isDesktop ? "24px" : "16px",
                padding: isDesktop ? "48px" : "40px 24px",
                textAlign: "center",
            }}
        >
            <CourseworkEmblem
                width={isDesktop ? 200 : 120}
                height={isDesktop ? 100 : 60}
                detail={isDesktop}
            />

            <div style={{ display: "flex", flexDirection: "column", gap: isDesktop ? "10px" : "16px" }}>
                <div style={{ ...text.heading, fontSize: isDesktop ? "30px" : "24px", color: color.ink }}>
                    {bio.name}
                </div>

                <div style={{ ...text.label, lineHeight: 1.8, color: color.inkSecondary }}>
                    {isDesktop
                        ? bio.majors.map((major) => (
                              <span key={major}>
                                  {major}
                                  <br />
                              </span>
                          ))
                        : <>{jointMajors(bio)}<br /></>}
                    {bio.school}
                </div>
            </div>

            <div style={{ ...text.label, color: color.inkSecondary }}>
                {isDesktop ? "select a semester" : "select a semester above"}
            </div>
        </div>
    );
}