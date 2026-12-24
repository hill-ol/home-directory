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

export function terminalPrompt(bio: Bio): string {
    return `${bio.name.split(" ")[0]}@${bio.school.split(" ")[0]}`.toLowerCase();
}

export function neofetchFact(bio: Bio, kind: "school" | "class" | "location" | "coop"): string {
    switch (kind) {
        case "school": return bio.school;
        case "class": return `${bio.study.split(" @ ")[0]}, ${bio.gradClass}`;
        case "location": return bio.location;
        case "coop": return `on co-op @ ${bio.coop}`;
    }
}

export function jointMajors(bio: Bio): string {
    return bio.majors.join(" and ");
}

export function courseworkSubtitle(bio: Bio): string {
    return `${jointMajors(bio)} combined major, ${bio.school}, ${bio.gradClass}`;
}

export function readmeHeading(bio: Bio): string {
    return `Hi, I'm ${bio.name.split(" ")[0]}.`;
}

export function uptime(start: string, now = new Date()) {
    const from = new Date(start);
    let totalMonths = (now.getFullYear() - from.getFullYear()) * 12 + now.getMonth() - from.getMonth();
    if (now.getDate() < from.getDate()) totalMonths--;
    const anchor = new Date(from);
    anchor.setMonth(from.getMonth() + totalMonths);
    const days = Math.max(0, Math.floor((now.getTime() - anchor.getTime()) / 86_400_000));
    return { totalMonths, years: Math.floor(totalMonths / 12), months: totalMonths % 12, days };
}
