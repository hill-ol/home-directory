import { z } from "zod";
import { STAMP_CITIES } from "@/lib/stamp-layout";
import type { JsonSchema } from "@/lib/form-schema";

const nonEmpty = z.string().trim().min(1, "cannot be empty");

const longText = nonEmpty.meta({ multiline: true });
const technologies = z.array(nonEmpty.meta({ title: "Technology" }));

const percent = z
    .string()
    .regex(/^-?\d+(\.\d+)?%$/, 'must be a percentage such as "47%"');

const position = z.object({ top: percent, left: percent }).meta({ hidden: true });

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "must be lowercase letters, digits and single hyphens");

const optionalUrl = z.union([z.literal(""), z.url("must be a valid URL")]);

function uniqueBy<K extends string>(field: K) {
    return (list: Record<K, string>[], ctx: z.RefinementCtx) => {
        const seen = new Set<string>();

        list.forEach((item, index) => {
            if (seen.has(item[field])) {
                ctx.addIssue({
                    code: "custom",
                    path: [index, field],
                    message: `duplicate ${field} "${item[field]}"`,
                });
            }
            seen.add(item[field]);
        });
    };
}

const imageSchema = z.strictObject({
    src: z.string(),
    alt: nonEmpty,
    width: z.int().positive(),
    height: z.int().positive(),
    caption: nonEmpty.optional(),
});

const shotSchema = imageSchema.extend({
    src: z.union([
        z.string().regex(/^\/[^/]/, "must be a path under public/, such as /projects/toggo/1.png"),
        z.url({ protocol: /^https$/, hostname: /\.storage\.[a-z0-9.-]+\.neon\.tech$/ }),
    ]),
    title: nonEmpty.optional(),
}).meta({ title: "Screenshot" });

const projectSchema = z.strictObject({
    slug,
    filename: nonEmpty,
    title: nonEmpty,
    tagline: nonEmpty,
    description: longText,
    stack: technologies,
    github: optionalUrl.optional(),
    live: optionalUrl.optional(),
    period: nonEmpty,
    role: nonEmpty,
    home: position.optional(),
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

const projectsSchema = z
    .array(projectSchema)
    .min(1, "the site needs at least one project")
    .superRefine(uniqueBy("slug"));

const stackSchema = z.array(
    z.object({ label: nonEmpty, iconSlug: nonEmpty, desktop: position }),
);

const orgsSchema = z.array(
    z.object({ label: nonEmpty, src: nonEmpty, desktop: position }),
);

const contactLinkSchema = z.object({
    label: nonEmpty,
    href: nonEmpty,
    display: nonEmpty,
    icon: z.string().nullable(),
    external: z.boolean(),
    desktop: position.optional(),
});

const contactSchema = z.object({
    email: contactLinkSchema,
    linkedin: contactLinkSchema,
    github: contactLinkSchema,
    resume: contactLinkSchema,
});

const hex = z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'must be a hex colour such as "#A8D4C8"');

const stampPhotoSchema = imageSchema.extend({
    src: z.string().startsWith("/stamps/", 'must start with "/stamps/"'),
}).meta({ title: "Photo" });

const stampSchema = z.strictObject({
    city: z.enum(STAMP_CITIES),
    country: nonEmpty,
    detail: nonEmpty,
    season: nonEmpty,
    color: hex,
    darkColor: hex,
    photos: z.array(stampPhotoSchema).min(1).optional(),
    note: longText.optional(),
    link: z.strictObject({ label: nonEmpty, href: z.url("must be a valid URL") }).optional(),
});

const stampsSchema = z
    .array(stampSchema)
    .superRefine(uniqueBy("city"))
    .superRefine((list, ctx) => {
        const cities = list.map((stamp) => stamp.city);

        STAMP_CITIES.filter((city) => !cities.includes(city)).forEach((city) =>
            ctx.addIssue({ code: "custom", path: [], message: `missing the ${city} stamp` }),
        );
    });

const bioSchema = z.strictObject({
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

const neofetchRowSchema = z.discriminatedUnion("kind", [
    z.strictObject({ key: nonEmpty, value: nonEmpty, kind: z.literal("text") }),
    z.strictObject({ key: nonEmpty, value: nonEmpty, kind: z.literal("typewriter") }),
    z.strictObject({ key: nonEmpty, value: z.literal(""), kind: z.literal("uptime") }),
]);

const readmeSchema = z.strictObject({
    bioParagraphs: z.array(longText.meta({ title: "Paragraph" })).min(1),
    currently: z.array(z.strictObject({ field: nonEmpty, value: nonEmpty })),
    neofetch: z.array(neofetchRowSchema),
    lastModified: nonEmpty,
});

const courseSchema = z.strictObject({ name: nonEmpty, note: nonEmpty });

const courseworkSchema = z
    .array(
        z.strictObject({
            id: z.string().regex(/^[a-z]+\d{4}$/, 'must look like "fall2024"'),
            label: nonEmpty,
            vibe: nonEmpty,
            location: nonEmpty,
            color: hex,
            darkColor: hex,
            courses: z.array(courseSchema).min(1).superRefine(uniqueBy("name")),
        }).refine((s) => s.label.toLowerCase().replace(/\s+/g, "") === s.id, {
            path: ["label"],
            message: 'must match the id, so "fall2024" is "Fall 2024"',
        }),
    )
    .min(1)
    .superRefine(uniqueBy("id"));

const presentation = {
    number: nonEmpty,
    poster: z.string().startsWith("/research/", 'must start with "/research/"'),
    posterWidth: z.int().positive(),
    posterHeight: z.int().positive(),
    posterLabel: nonEmpty,
    institution: nonEmpty,
    meta: z.array(nonEmpty),
    award: nonEmpty.nullable(),
    credit: nonEmpty,
    link: z.strictObject({ href: z.url("must be a valid URL"), label: nonEmpty }).nullable(),
};

const linkedEntry = z.strictObject({
    ...presentation,
    project: slug,
}).meta({ title: "Linked to a project" });

const standaloneEntry = z.strictObject({
    ...presentation,
    title: nonEmpty,
    tagline: nonEmpty,
    abstract: longText,
    stack: technologies,
}).meta({ title: "Own write-up" });

const researchSchema = z.array(z.union([linkedEntry, standaloneEntry])).min(1);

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

export type Position = z.infer<typeof position>;
export type Project = z.infer<typeof projectSchema>;
export type PlacedProject = Project & { home: NonNullable<Project["home"]> };
export type Image = z.infer<typeof imageSchema>;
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
export type ResearchSource = ContentMap["research"][number];
export type ResearchEntry = z.infer<typeof standaloneEntry> & { slug?: string };

export function validateContent<K extends ContentKey>(
    key: K,
    data: unknown,
): ContentMap[K] {
    return schemas[key].parse(data) as ContentMap[K];
}

export function formSchemaFor(key: ContentKey): JsonSchema {
    return z.toJSONSchema(schemas[key], { io: "input" }) as JsonSchema;
}

export const CONTENT_KEYS = Object.keys(schemas) as ContentKey[];

export function isContentKey(key: string): key is ContentKey {
    return Object.hasOwn(schemas, key);
}