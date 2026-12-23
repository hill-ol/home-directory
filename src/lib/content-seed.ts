import { bio as seedBio } from "@/content/bio";
import { contact as seedContact } from "@/content/contact";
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
import type { ContentMap } from "@/lib/schemas";

// No server-only here: db/seed.ts imports this outside Next.

/*
 * The committed src/content modules stay in the repo as the seed and as the
 * fallback. They are not dead code: they are what the site renders if the
 * database is unreachable, which on the Free plan includes a compute
 * suspended over quota.
 */
export const seed: ContentMap = {
    bio: seedBio,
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
