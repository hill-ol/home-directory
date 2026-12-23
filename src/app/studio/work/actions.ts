"use server";

import { getContentForWrite } from "@/lib/content";
import { setContent } from "@/lib/content/write";
import { layoutItems, placeMissing } from "@/lib/desktop-layout";
import { attempt, type SaveResult } from "@/lib/content/save-result";
import type { Project } from "@/lib/content/schemas";

export async function saveProjectDescription(
    slug: string,
    description: string,
): Promise<SaveResult> {
    return attempt(async () => {
        const projects = await getContentForWrite("projects");

        if (!projects.some((project) => project.slug === slug)) {
            return { ok: false, error: `No project with slug "${slug}".` };
        }

        await setContent(
            "projects",
            projects.map((project) =>
                project.slug === slug ? { ...project, description } : project,
            ),
        );

        return { ok: true };
    });
}

export type NewProject = Required<
    Pick<Project, "slug" | "filename" | "title" | "tagline" | "description" | "period" | "role" | "stack" | "github" | "live">
>;

export async function addProject(input: NewProject): Promise<SaveResult> {
    return attempt(async () => {
        const projects = await getContentForWrite("projects");

        if (projects.some((project) => project.slug === input.slug)) {
            return {
                ok: false,
                error: `A project with the slug "${input.slug}" already exists.`,
            };
        }

        const [stack, orgs, contact, bio] = await Promise.all([
            getContentForWrite("stack"),
            getContentForWrite("orgs"),
            getContentForWrite("contact"),
            getContentForWrite("bio"),
        ]);
        const items = layoutItems({
            projects: [input, ...projects],
            stack,
            orgs,
            resume: contact.resume,
        });
        const home = placeMissing(items, bio.name).get(`project:${input.slug}`);

        await setContent("projects", [{ ...input, home }, ...projects]);

        return { ok: true };
    });
}
