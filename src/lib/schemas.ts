import { z } from "zod";
import { STAMP_LAYOUT } from "@/components/stamps/layout";
import type { JsonSchema } from "@/lib/form-schema";

/*
 * What stops a bad shape reaching the database.
 *
 * Before the editor existed, a typo in src/content failed `npm run build`.
 * Once something writes through setContent() that safety net is gone: a bad
 * value lands in a jsonb column and renders. These schemas are the
 * replacement, checked on the server at the write boundary.
 */

const nonEmpty = z.string().trim().min(1, "cannot be empty");

/*
 * `.meta()` keys are read by the studio form, never by validation: `multiline`
 * gives a field a text box, `hidden` leaves it out of the form (its value is
 * kept), and `title` names a field or a list's items.
 */
const longText = nonEmpty.meta({ multiline: true });
const technologies = z.array(nonEmpty.meta({ title: "Technology" }));

/* Desktop canvas coordinates are CSS percentages, as in "47%". */
const percent = z
    .string()
    .regex(/^-?\d+(\.\d+)?%$/, 'must be a percentage such as "47%"');

/*
 * Several projects carry "" for a link they do not have, which is the shape
 * already in the data, so an empty string is valid and anything else must be
 * a real URL.
 */
const optionalUrl = z.union([z.literal(""), z.url("must be a valid URL")]);

/*
 * A screenshot is either a file under public/ or an object in the project-media
 * bucket, the only remote host next.config.ts lets next/image load. The size is
 * required so the page reserves the space and can tell a phone screen from a
 * browser window.
 */
const shotSchema = z.strictObject({
    src: z.union([
        z.string().regex(/^\/[^/]/, "must be a path under public/, such as /projects/toggo/1.png"),
        z.url({ protocol: /^https$/, hostname: /\.storage\.[a-z0-9.-]+\.neon\.tech$/ }),
    ]),
    alt: nonEmpty,
    width: z.int().positive(),
    height: z.int().positive(),
    title: nonEmpty.optional(),
    caption: nonEmpty.optional(),
}).meta({ title: "Screenshot" });

export const projectSchema = z.strictObject({
    slug: z
        .string()
        .regex(
            /^[a-z0-9]+(-[a-z0-9]+)*$/,
            "must be lowercase letters, digits and single hyphens",
        ),
    filename: nonEmpty,
    title: nonEmpty,
    tagline: nonEmpty,
    description: longText,
    stack: technologies,
    github: optionalUrl.optional(),
    live: optionalUrl.optional(),
    period: nonEmpty,
    role: nonEmpty,
    home: z.object({ top: percent, left: percent }).optional().meta({ hidden: true }),
    problem: longText.optional(),
    solution: longText.optional(),
    client: z.strictObject({ name: nonEmpty, href: z.url().optional() }).optional(),
    team: nonEmpty.optional(),
    contributions: z
        .array(z.strictObject({ title: nonEmpty, body: longText, tags: z.array(nonEmpty.meta({ title: "Tag" })) }))
        .optional(),
    gallery: z.array(shotSchema).optional(),
    stackGroups: z
        .array(
            z.strictObject({
                group: nonEmpty,
                items: z
                    .array(z.strictObject({ name: nonEmpty, why: nonEmpty }).meta({ title: "Tool" }))
                    .min(1)
                    .meta({ title: "Tools" }),
            }),
        )
        .optional(),
});

/*
 * The slug is the key the rest of the site joins on: research entries name
 * it, and /projects/<slug> is built from it. A duplicate would make
 * findProject return whichever came first, silently.
 */
export const projectsSchema = z
    .array(projectSchema)
    .min(1, "the site needs at least one project")
    .superRefine((list, ctx) => {
        const seen = new Set<string>();

        list.forEach((project, index) => {
            if (seen.has(project.slug)) {
                ctx.addIssue({
                    code: "custom",
                    path: [index, "slug"],
                    message: `duplicate slug "${project.slug}"`,
                });
            }
            seen.add(project.slug);
        });
    });

const desktop = z.object({ top: percent, left: percent }).meta({ hidden: true });

// Positions for these three are edited at /studio/desktop.
export const stackSchema = z.array(
    z.object({ label: nonEmpty, iconSlug: nonEmpty, desktop }),
);

export const orgsSchema = z.array(
    z.object({ label: nonEmpty, src: nonEmpty, desktop }),
);

const contactLinkSchema = z.object({
    label: nonEmpty,
    href: nonEmpty,
    display: nonEmpty,
    icon: z.string().nullable(),
    external: z.boolean(),
    desktop: desktop.optional(),
});

export const contactSchema = z.object({
    email: contactLinkSchema,
    linkedin: contactLinkSchema,
    github: contactLinkSchema,
    resume: contactLinkSchema,
});

/*
 * Six-digit hex, the only form the stamp palettes use!
 */
const hex = z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'must be a hex colour such as "#A8D4C8"');

const stampPhotoSchema = z.strictObject({
    src: z.string().startsWith("/stamps/", 'must start with "/stamps/"'),
    alt: nonEmpty,
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    caption: nonEmpty.optional(),
}).meta({ title: "Photo" });

const stampSchema = z.strictObject({
    city: nonEmpty,
    country: nonEmpty,
    detail: nonEmpty,
    season: nonEmpty,
    color: hex,
    darkColor: hex,
    photos: z.array(stampPhotoSchema).min(1).optional(),
    note: longText.optional(),
    link: z.strictObject({ label: nonEmpty, href: z.url("must be a valid URL") }).optional(),
});

export const stampsSchema = z.array(stampSchema).superRefine((list, ctx) => {
    const placed = Object.keys(STAMP_LAYOUT);
    const seen = new Set<string>();

    list.forEach((stamp, index) => {
        if (!placed.includes(stamp.city)) {
            ctx.addIssue({
                code: "custom",
                path: [index, "city"],
                message: `"${stamp.city}" has no position in STAMP_LAYOUT`,
            });
        }
        if (seen.has(stamp.city)) {
            ctx.addIssue({
                code: "custom",
                path: [index, "city"],
                message: `duplicate city "${stamp.city}"`,
            });
        }
        seen.add(stamp.city);
    });

    placed
        .filter((city) => !seen.has(city))
        .forEach((city) =>
            ctx.addIssue({
                code: "custom",
                path: [],
                message: `missing the ${city} stamp`,
            }),
        );
});

export const bioSchema = z.strictObject({
    name: nonEmpty,
    study: nonEmpty,
    school: nonEmpty,
    majors: z.array(nonEmpty).min(1),
    gradClass: nonEmpty,
    coop: nonEmpty,
    location: nonEmpty,
    availableFrom: nonEmpty,
    scholarCities: z.array(nonEmpty),
    uptimeStart: z.iso.date('must be a date such as "2024-09-01"'),
    tagline: nonEmpty,
});

/*
 * The uptime row is filled in live from bio.uptimeStart, so its stored value
 * is always empty. Every other row must say something.
 */
const neofetchRowSchema = z.discriminatedUnion("kind", [
    z.strictObject({ key: nonEmpty, value: nonEmpty, kind: z.literal("text") }),
    z.strictObject({ key: nonEmpty, value: nonEmpty, kind: z.literal("typewriter") }),
    z.strictObject({ key: nonEmpty, value: z.literal(""), kind: z.literal("uptime") }),
]);

export const readmeSchema = z.strictObject({
    bioParagraphs: z.array(longText.meta({ title: "Paragraph" })).min(1),
    currently: z.array(z.strictObject({ field: nonEmpty, value: nonEmpty })),
    neofetch: z.array(neofetchRowSchema),
    lastModified: nonEmpty,
});

const courseSchema = z.strictObject({ name: nonEmpty, note: nonEmpty });

/* The id keys each semester tab, so two semesters must never share one. */
export const courseworkSchema = z
    .array(
        z.strictObject({
            id: z.string().regex(/^[a-z]+\d{4}$/, 'must look like "fall2024"'),
            label: nonEmpty,
            vibe: nonEmpty,
            location: nonEmpty,
            color: hex,
            darkColor: hex,
            courses: z.array(courseSchema).min(1),
        }),
    )
    .min(1)
    .superRefine((list, ctx) => {
        const seen = new Set<string>();
        list.forEach((semester, index) => {
            if (seen.has(semester.id)) {
                ctx.addIssue({
                    code: "custom",
                    path: [index, "id"],
                    message: `duplicate id "${semester.id}"`,
                });
            }
            seen.add(semester.id);
        });
    });

const presentation = {
    number: nonEmpty,
    poster: z.string().startsWith("/research/", 'must start with "/research/"'),
    posterWidth: z.number().int().positive(),
    posterHeight: z.number().int().positive(),
    posterLabel: nonEmpty,
    institution: nonEmpty,
    meta: z.array(nonEmpty),
    award: nonEmpty.nullable(),
    credit: nonEmpty,
    link: z.strictObject({ href: z.url("must be a valid URL"), label: nonEmpty }).nullable(),
};

/*
 * An entry either names a project and borrows its prose, or carries its own.
 * Both shapes are strict, so an entry with a project and an abstract matches
 * neither and is refused: the two copies of an abstract cannot drift again.
 */
const linkedEntry = z.strictObject({
    ...presentation,
    project: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "must be a project slug"),
}).meta({ title: "Linked to a project" });

const standaloneEntry = z.strictObject({
    ...presentation,
    title: nonEmpty,
    tagline: nonEmpty,
    abstract: longText,
    stack: technologies,
}).meta({ title: "Own write-up" });

export const researchSchema = z.array(z.union([linkedEntry, standaloneEntry])).min(1);

/*
 * Every content key, and the only place one is declared. ContentMap is
 * inferred from this map, so a key cannot exist without a schema.
 */
const schemas = {
    bio: bioSchema,
    readme: readmeSchema,
    research: researchSchema,
    coursework: courseworkSchema,
    stamps: stampsSchema,
    projects: projectsSchema,
    stack: stackSchema,
    orgs: orgsSchema,
    contact: contactSchema,
} satisfies Record<string, z.ZodType>;

export type ContentMap = { [K in keyof typeof schemas]: z.infer<(typeof schemas)[K]> };
export type ContentKey = keyof ContentMap;

export type Project = z.infer<typeof projectSchema>;
export type PlacedProject = Project & { home: NonNullable<Project["home"]> };
export type Shot = z.infer<typeof shotSchema>;
export type Contribution = NonNullable<Project["contributions"]>[number];
export type StackGroup = NonNullable<Project["stackGroups"]>[number];
export type StoredStackItem = ContentMap["stack"][number];
export type Org = ContentMap["orgs"][number];
export type ContactLink = z.infer<typeof contactLinkSchema>;
export type Stamp = z.infer<typeof stampSchema>;
export type StampPhoto = z.infer<typeof stampPhotoSchema>;
export type Bio = ContentMap["bio"];
export type Readme = ContentMap["readme"];
export type NeofetchRow = z.infer<typeof neofetchRowSchema>;
export type Semester = ContentMap["coursework"][number];
export type Course = z.infer<typeof courseSchema>;
export type ResearchSource = ContentMap["research"][number];
export type ResearchEntry = z.infer<typeof standaloneEntry> & { slug?: string };

export function validateContent<K extends ContentKey>(
    key: K,
    data: unknown,
): ContentMap[K] {
    return schemas[key].parse(data) as ContentMap[K];
}

/*
 * The schema as plain JSON Schema, which is what the studio form draws from.
 * Generated here on the server so the Zod schemas never reach the browser.
 */
export function formSchemaFor(key: ContentKey): JsonSchema {
    return z.toJSONSchema(schemas[key], { io: "input" }) as JsonSchema;
}

/* Every key, in the order the content editor lists them. */
export const WRITABLE_KEYS = Object.keys(schemas) as ContentKey[];

/*
 * For a key that arrives as a string from the browser. Object.hasOwn, not
 * `in`, so "toString" and the rest of the prototype are not mistaken for keys.
 */
export function isWritableKey(key: string): key is ContentKey {
    return Object.hasOwn(schemas, key);
}
