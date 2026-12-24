import type { Metadata } from "next";

import { content } from "@/lib/content";
import type { PageMeta } from "@/lib/content/schemas";

export function pageMetadata(title: string, { description, ogDescription }: PageMeta): Metadata {
    const { bio } = content;

    return {
        title,
        description,
        openGraph: {
            title: `${title} | ${bio.name}`,
            description: ogDescription,
            images: [{ url: "/og", width: 1200, height: 630 }],
        },
        twitter: {
            card: "summary_large_image",
            title: `${title} | ${bio.name}`,
            description: ogDescription,
            images: ["/og"],
        },
    };
}
