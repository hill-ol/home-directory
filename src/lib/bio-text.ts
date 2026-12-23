import type { Bio } from "@/lib/content/schemas";

export function intro(bio: Bio): string {
    return `${bio.study}. ${bio.tagline}`;
}

export function introInline(bio: Bio): string {
    return `${bio.study}, ${bio.tagline}`;
}

export function introWithClass(bio: Bio): string {
    return `${bio.study}, ${bio.gradClass}. ${bio.tagline}`;
}

export function metaDescription(bio: Bio): string {
    return [
        introWithClass(bio),
        `Software engineer co-op at ${bio.coop}.`,
        `Global Scholar: ${bio.scholarCities.join(", ")}.`,
    ].join(" ");
}

export function readmeHeading(bio: Bio): string {
    return `Hi, I'm ${bio.name.split(" ")[0]}.`;
}