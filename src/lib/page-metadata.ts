import type { Metadata } from "next";

import { getSiteContent } from "@/lib/content/site";

export async function pageMetadata(
    title: string,
    description: string,
    ogDescription: string,
): Promise<Metadata> {
    const { bio } = await getSiteContent();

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
