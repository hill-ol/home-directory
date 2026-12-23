import { bio as seedBio } from "@/content/bio";
import { contact as seedContact } from "@/content/contact";
import { semesters as seedSemesters } from "@/content/coursework";
import { orgs as seedOrgs } from "@/content/orgs";
import { projects as seedProjects } from "@/content/projects";
import { readme as seedReadme } from "@/content/readme";
import { sources as seedResearch } from "@/content/research";
import { stack as seedStack } from "@/content/stack";
import { stamps as seedStamps } from "@/content/stamps";
import type { ContentMap } from "@/lib/content/schemas";

// No server-only here: db/seed.ts imports this outside Next.

export const seed: ContentMap = {
    bio: seedBio,
    projects: seedProjects,
    stack: seedStack.map(({ icon, ...rest }) => ({ ...rest, iconSlug: icon.slug })),
    orgs: seedOrgs,
    contact: seedContact,
    coursework: seedSemesters,
    stamps: seedStamps,
    readme: seedReadme,
    research: seedResearch,
};