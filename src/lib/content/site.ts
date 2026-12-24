import "server-only";
import { content } from "@/lib/content";
import { resolveStackIcons } from "@/lib/content/stack-icons";
import { resolveResearch } from "@/lib/content/research";

export const siteContent = {
    ...content,
    stack: resolveStackIcons(content.stack),
    research: resolveResearch(content.research, content.projects),
    lastModified: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
};

export type SiteContent = typeof siteContent;
