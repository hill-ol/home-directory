import { bio as seedBio, tagline as seedTagline } from "@/content/bio";
import { contact as seedContact, type ContactLink } from "@/content/contact";
import { semesters as seedSemesters } from "@/content/coursework";
import { orgs as seedOrgs } from "@/content/orgs";
import { projects as seedProjects } from "@/content/projects";
import {
    bioParagraphs as seedBioParagraphs,
    currently as seedCurrently,
    lastModified as seedLastModified,
    neofetch as seedNeofetch,
} from "@/content/readme";
import { sources as seedResearch } from "@/content/research";
import { stack as seedStack } from "@/content/stack";
import { stamps as seedStamps } from "@/content/stamps";

// No server-only here: db/seed.ts imports this outside Next.

/*
 * The stored stack shape. The database holds the simple-icons slug rather
 * than the icon object, so the row does not freeze a copy of the package
 * that goes stale on the next bump. Resolution happens in stack-icons.ts,
 * on the server, so the browser never loads the icon set.
 */
export type StoredStackItem = {
    label: string;
    iconSlug: string;
    desktop: { top: string; left: string };
};

/*
 * A structural type rather than `typeof seedBio`. The seed is declared `as
 * const`, so reusing its type would promise literal values ("Chewy", a
 * readonly two-tuple of majors) that a jsonb row cannot honour.
 */
export type Bio = {
    name: string;
    study: string;
    school: string;
    majors: readonly string[];
    gradClass: string;
    coop: string;
    location: string;
    availableFrom: string;
    scholarCities: readonly string[];
    uptimeStart: string;
    tagline: string;
};

export type ContentMap = {
    bio: Bio;
    projects: typeof seedProjects;
    stack: StoredStackItem[];
    orgs: typeof seedOrgs;
    contact: Record<keyof typeof seedContact, ContactLink>;
    coursework: typeof seedSemesters;
    stamps: typeof seedStamps;
    readme: {
        bioParagraphs: typeof seedBioParagraphs;
        currently: typeof seedCurrently;
        neofetch: typeof seedNeofetch;
        lastModified: string;
    };
    research: typeof seedResearch;
};

export type ContentKey = keyof ContentMap;

/*
 * The committed src/content modules stay in the repo as the seed and as the
 * fallback. They are not dead code: they are what the site renders if the
 * database is unreachable, which on the Free plan includes a compute
 * suspended over quota.
 */
export const seed: ContentMap = {
    bio: { ...seedBio, tagline: seedTagline },
    projects: seedProjects,
    stack: seedStack.map(({ icon, ...rest }) => ({ ...rest, iconSlug: icon.slug })),
    orgs: seedOrgs,
    contact: seedContact,
    coursework: seedSemesters,
    stamps: seedStamps,
    readme: {
        bioParagraphs: seedBioParagraphs,
        currently: seedCurrently,
        neofetch: seedNeofetch,
        lastModified: seedLastModified,
    },
    research: seedResearch,
};
