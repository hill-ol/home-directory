"use server";

import { getContentForWrite } from "@/lib/content";
import { setContent } from "@/lib/content/write";
import { layoutItems, placeMissing } from "@/lib/desktop-layout";
import { attempt, type SaveResult } from "@/lib/content/save-result";
import type { Position, Project } from "@/lib/content/schemas";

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

// Rows are written one at a time, so a refusal part way leaves the earlier rows saved.
export async function saveDesktopLayout(
    changes: Record<string, Position>,
): Promise<SaveResult> {
    const moved = (id: string) => changes[id];

    return attempt(async () => {
        const [projects, stack, orgs, contact] = await Promise.all([
            getContentForWrite("projects"),
            getContentForWrite("stack"),
            getContentForWrite("orgs"),
            getContentForWrite("contact"),
        ]);

        if (projects.some((p) => moved(`project:${p.slug}`))) {
            await setContent(
                "projects",
                projects.map((p) => {
                    const at = moved(`project:${p.slug}`);
                    return at ? { ...p, home: at } : p;
                }),
            );
        }

        if (stack.some((s) => moved(`stack:${s.label}`))) {
            await setContent(
                "stack",
                stack.map((s) => ({ ...s, desktop: moved(`stack:${s.label}`) ?? s.desktop })),
            );
        }

        if (orgs.some((o) => moved(`org:${o.label}`))) {
            await setContent(
                "orgs",
                orgs.map((o) => ({ ...o, desktop: moved(`org:${o.label}`) ?? o.desktop })),
            );
        }

        if (moved("resume")) {
            await setContent("contact", {
                ...contact,
                resume: { ...contact.resume, desktop: moved("resume") },
            });
        }

        return { ok: true };
    });
}
