import type { SaveIssue } from "@/lib/save-result";

/*
 * The subset of JSON Schema that z.toJSONSchema produces for the content
 * schemas, plus the three `.meta()` keys the form reads.
 */
export type JsonSchema = {
    type?: string | string[];
    properties?: Record<string, JsonSchema>;
    required?: string[];
    items?: JsonSchema;
    anyOf?: JsonSchema[];
    oneOf?: JsonSchema[];
    const?: unknown;
    title?: string;
    description?: string;
    hidden?: boolean;
    multiline?: boolean;
};

export type Path = (string | number)[];

export type Shape =
    | { kind: "string" }
    | { kind: "number" }
    | { kind: "boolean" }
    | { kind: "object" }
    | { kind: "array" }
    | { kind: "nullable"; inner: JsonSchema }
    | { kind: "choice"; variants: JsonSchema[]; discriminator?: string }
    | { kind: "unknown" };

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function shapeOf(schema: JsonSchema): Shape {
    if (Array.isArray(schema.type)) {
        const types = schema.type.filter((type) => type !== "null");
        const inner = { ...schema, type: types.length === 1 ? types[0] : types };
        return types.length < schema.type.length ? { kind: "nullable", inner } : shapeOf(inner);
    }

    const options = schema.anyOf ?? schema.oneOf;

    if (options) {
        const present = options.filter((option) => option.type !== "null");
        if (present.length < options.length) {
            return { kind: "nullable", inner: present.length === 1 ? present[0] : { anyOf: present } };
        }
        if (present.every((option) => option.type === "string")) return { kind: "string" };
        return { kind: "choice", variants: present, discriminator: discriminatorOf(present) };
    }

    switch (schema.type) {
        case "string":
            return { kind: "string" };
        case "integer":
        case "number":
            return { kind: "number" };
        case "boolean":
            return { kind: "boolean" };
        case "object":
            return { kind: "object" };
        case "array":
            return { kind: "array" };
        default:
            return { kind: "unknown" };
    }
}

function discriminatorOf(variants: JsonSchema[]): string | undefined {
    return Object.keys(variants[0]?.properties ?? {}).find((key) =>
        variants.every((variant) => variant.properties?.[key]?.const !== undefined),
    );
}

export function variantIndex(variants: JsonSchema[], discriminator: string | undefined, value: unknown): number {
    if (!isRecord(value)) return 0;

    if (discriminator) {
        const index = variants.findIndex(
            (variant) => variant.properties?.[discriminator]?.const === value[discriminator],
        );
        return Math.max(index, 0);
    }

    const keys = Object.keys(value);
    let best = 0;
    let bestScore = -Infinity;

    variants.forEach((variant, index) => {
        const props = variant.properties ?? {};
        const known = keys.filter((key) => Object.hasOwn(props, key)).length;
        const score = known - (keys.length - known) * 2;
        if (score > bestScore) {
            best = index;
            bestScore = score;
        }
    });

    return best;
}

export function variantLabel(
    variant: JsonSchema,
    index: number,
    variants: JsonSchema[],
    discriminator?: string,
): string {
    if (variant.title) return variant.title;
    if (discriminator) return String(variant.properties?.[discriminator]?.const);

    const own = (variant.required ?? []).find((key) =>
        variants.every((other) => other === variant || !other.properties?.[key]),
    );
    return own ? labelFor(own, variant.properties?.[own]) : `Option ${index + 1}`;
}

/* What a newly added field or item starts as: required keys only. */
export function emptyFor(schema: JsonSchema): unknown {
    if (schema.const !== undefined) return schema.const;

    const shape = shapeOf(schema);
    switch (shape.kind) {
        case "string":
            return "";
        case "number":
            return 0;
        case "boolean":
            return false;
        case "nullable":
            return null;
        case "choice":
            return emptyFor(shape.variants[0]);
        case "array":
            return [];
        case "object":
            return Object.fromEntries(
                (schema.required ?? []).map((key) => [key, emptyFor(schema.properties?.[key] ?? {})]),
            );
        default:
            return null;
    }
}

/* Keeps whatever the old value and the new variant have in common. */
export function switchVariant(value: unknown, variant: JsonSchema): unknown {
    const fresh = emptyFor(variant);
    if (!isRecord(value) || !isRecord(fresh)) return fresh;

    const props = variant.properties ?? {};
    for (const [key, old] of Object.entries(value)) {
        if (Object.hasOwn(props, key) && props[key].const === undefined) fresh[key] = old;
    }
    return fresh;
}

export function labelFor(key: string, schema?: JsonSchema): string {
    if (schema?.title) return schema.title;
    return capitalize(key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase());
}

export function capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

export function singular(label: string): string {
    const lower = label.toLowerCase();
    if (lower.endsWith("ies")) return `${lower.slice(0, -3)}y`;
    if (lower.endsWith("s") && !lower.endsWith("ss")) return lower.slice(0, -1);
    return lower;
}

const SUMMARY_KEYS = ["title", "name", "label", "city", "field", "key", "project", "slug", "id", "alt"];

/* The text a collapsed card shows. */
export function summaryOf(item: unknown): string | undefined {
    if (!isRecord(item)) return undefined;

    for (const key of SUMMARY_KEYS) {
        const value = item[key];
        if (typeof value === "string" && value.trim()) return value;
    }
    return undefined;
}

const keyOf = (path: Path) => path.join(".");

export function issuesAt(issues: SaveIssue[], path: Path): SaveIssue[] {
    const key = keyOf(path);
    return issues.filter((issue) => keyOf(issue.path) === key);
}

export function hasIssuesUnder(issues: SaveIssue[], path: Path): boolean {
    const key = keyOf(path);
    return issues.some((issue) => {
        const at = keyOf(issue.path);
        return at === key || at.startsWith(`${key}.`);
    });
}
