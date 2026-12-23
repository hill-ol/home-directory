import "server-only";
import { cache } from "react";
import { getAllContent } from "@/lib/content";
import { resolveStackIcons } from "@/lib/content/stack-icons";
import { resolveResearch } from "@/lib/content/research";

export const getSiteContent = cache(async () => {
    const content = await getAllContent();
    const { projects, research, stack } = content;

    return {
        ...content,
        stack: resolveStackIcons(stack),
        research: resolveResearch(research, projects),
    };
});

export type SiteContent = Awaited<ReturnType<typeof getSiteContent>>;