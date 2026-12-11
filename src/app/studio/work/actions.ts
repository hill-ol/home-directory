"use server";

import { ZodError } from "zod";
import { getContentForWrite } from "@/lib/content";
import { setContent } from "@/lib/content-write";
import { layoutItems, placeMissing, type Position } from "@/lib/desktop-layout";

export type SaveResult = { ok: true } | { ok: false; error: string };

function describe(error: unknown): string {
    if (error instanceof Response) {
        return error.status === 401
            ? "Your session has expired. Sign in again."
            : `Request refused (${error.status}).`;
    }

    if (error instanceof ZodError) {
        const issue = error.issues[0];
        const where = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
        return `${where}${issue.message}`;
    }

    return error instanceof Error ? error.message : "Something went wrong.";
}

/*
 * A save rewrites the whole projects array, since the row holds the array as
 * one jsonb document. With a single author that is fine; two tabs editing at
 * once would mean the later save silently wins.
 */
export async function saveProjectDescription(
    slug: string,
    description: string,
): Promise<SaveResult> {
    try {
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
    } catch (error) {
        return { ok: false, error: describe(error) };
    }
}

export type NewProject = {
    slug: string;
    filename: string;
    title: string;
    tagline: string;
    description: string;
    period: string;
    role: string;
    stack: string[];
    github: string;
    live: string;
};

/*
 * Adds a project to the front of the array.
 *
 * Order is not decoration: it drives /work, the mobile home grid, and
 * sitemap.ts, and it is reverse chronological. A project being added is
 * almost always the newest one, so it goes first rather than last.
 *
 * `home` goes to the most open free spot on the desktop canvas; adjust it
 * by eye at /studio/desktop.
 *
 * The payload is shaped for the form's convenience, not trusted: setContent
 * runs it through the schema, which is what actually decides.
 */
export async function addProject(input: NewProject): Promise<SaveResult> {
    try {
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
    } catch (error) {
        return { ok: false, error: describe(error) };
    }
}

/*
 * `changes` is keyed by layout item id: project:<slug>, stack:<label>,
 * org:<label>, or resume. Only rows with a change are written, one at a time,
 * so a refusal part way leaves the earlier rows saved.
 */
export async function saveDesktopLayout(
    changes: Record<string, Position>,
): Promise<SaveResult> {
    const moved = (id: string) => changes[id];

    try {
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
    } catch (error) {
        return { ok: false, error: describe(error) };
    }
}
