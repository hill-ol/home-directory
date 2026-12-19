"use client";

import { ArrowDown, ArrowUp, CaretDown, CaretRight, Plus, Trash } from "@phosphor-icons/react/ssr";
import { useState, type CSSProperties, type ReactNode } from "react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import {
    capitalize,
    emptyFor,
    hasIssuesUnder,
    isRecord,
    issuesAt,
    labelFor,
    shapeOf,
    singular,
    summaryOf,
    switchVariant,
    variantIndex,
    variantLabel,
    type JsonSchema,
    type Path,
} from "@/lib/form-schema";
import type { SaveIssue } from "@/lib/save-result";
import { color, font, hairline, line } from "@/lib/theme";

type NodeProps = {
    schema: JsonSchema;
    value: unknown;
    onChange: (next: unknown) => void;
    path: Path;
    label: string;
    issues: SaveIssue[];
    /** Skip the labelled group, because a card or the page already frames it. */
    bare?: boolean;
};

/*
 * Draws a form for any content key from its JSON Schema. The value in and the
 * value out are the same JSON the raw editor holds, so saving is unchanged.
 * Fields marked `hidden` are not drawn but are kept, because every edit copies
 * the object it changes rather than rebuilding it.
 */
export default function SchemaForm({
    schema,
    value,
    onChange,
    issues,
    label,
}: {
    schema: JsonSchema;
    value: unknown;
    onChange: (next: unknown) => void;
    issues: SaveIssue[];
    label: string;
}) {
    return (
        <Node schema={schema} value={value} onChange={onChange} path={[]} label={label} issues={issues} bare />
    );
}

function Node(props: NodeProps) {
    const shape = shapeOf(props.schema);

    switch (shape.kind) {
        case "string":
            return <TextNode {...props} />;
        case "number":
            return <NumberNode {...props} />;
        case "boolean":
            return <BooleanNode {...props} />;
        case "object":
            return <ObjectNode {...props} />;
        case "array":
            return <ArrayNode {...props} />;
        case "nullable":
            return <NullableNode {...props} inner={shape.inner} />;
        case "choice":
            return <ChoiceNode {...props} variants={shape.variants} discriminator={shape.discriminator} />;
        default:
            return <Note>{props.label} can only be edited as JSON.</Note>;
    }
}

const idName = (path: Path) => path.join("-") || "root";

function TextNode({ schema, value, onChange, path, label, issues }: NodeProps) {
    return (
        <div>
            <Field
                idPrefix="cf"
                name={idName(path)}
                label={label}
                hint={schema.description}
                value={typeof value === "string" ? value : ""}
                onChange={onChange}
                multiline={schema.multiline}
                rows={4}
            />
            <Errors issues={issuesAt(issues, path)} />
        </div>
    );
}

function NumberNode({ schema, value, onChange, path, label, issues }: NodeProps) {
    return (
        <div>
            <Field
                idPrefix="cf"
                name={idName(path)}
                label={label}
                hint={schema.description}
                type="number"
                value={typeof value === "number" ? String(value) : ""}
                onChange={(text) => onChange(text.trim() === "" ? "" : Number(text))}
            />
            <Errors issues={issuesAt(issues, path)} />
        </div>
    );
}

function BooleanNode({ value, onChange, path, label, issues }: NodeProps) {
    return (
        <div>
            <label
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontFamily: font.body,
                    fontSize: "15px",
                    color: color.ink,
                }}
            >
                <input type="checkbox" checked={value === true} onChange={(event) => onChange(event.target.checked)} />
                {label}
            </label>
            <Errors issues={issuesAt(issues, path)} />
        </div>
    );
}

function ObjectNode({ schema, value, onChange, path, label, issues, bare }: NodeProps) {
    const record = isRecord(value) ? value : {};
    const required = new Set(schema.required ?? []);
    const editable = Object.entries(schema.properties ?? {}).filter(
        ([, sub]) => !sub.hidden && sub.const === undefined,
    );
    const shown = editable.filter(([key]) => required.has(key) || record[key] !== undefined);
    const addable = editable.filter(([key]) => !required.has(key) && record[key] === undefined);

    const setKey = (key: string, next: unknown) => {
        const copy = { ...record };
        if (next === undefined) delete copy[key];
        else copy[key] = next;
        onChange(copy);
    };

    const body = (
        <div style={{ display: "grid", gap: "16px" }}>
            <Errors issues={issuesAt(issues, path)} />

            {shown.map(([key, sub]) => {
                const name = labelFor(key, sub);
                const node = (
                    <Node
                        schema={sub}
                        value={record[key]}
                        onChange={(next) => setKey(key, next)}
                        path={[...path, key]}
                        label={name}
                        issues={issues}
                    />
                );

                return required.has(key) ? (
                    <div key={key}>{node}</div>
                ) : (
                    <div key={key} style={{ display: "grid", gap: "8px", justifyItems: "start" }}>
                        <div style={{ width: "100%" }}>{node}</div>
                        <Button type="button" variant="quiet" onClick={() => setKey(key, undefined)}>
                            Remove {name.toLowerCase()}
                        </Button>
                    </div>
                );
            })}

            {addable.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {addable.map(([key, sub]) => (
                        <AddButton key={key} onClick={() => setKey(key, emptyFor(sub))}>
                            {labelFor(key, sub).toLowerCase()}
                        </AddButton>
                    ))}
                </div>
            )}
        </div>
    );

    return bare ? body : <Group label={label}>{body}</Group>;
}

function ArrayNode({ schema, value, onChange, path, label, issues, bare }: NodeProps) {
    const list = Array.isArray(value) ? value : [];
    const itemSchema = schema.items ?? {};
    const itemKind = shapeOf(itemSchema).kind;
    const asCards = itemKind === "object" || itemKind === "choice";
    const one = itemSchema.title?.toLowerCase() ?? singular(label);
    const [added, setAdded] = useState<number | null>(null);

    const move = (from: number, to: number) => {
        const next = list.slice();
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        onChange(next);
    };
    const setAt = (index: number, item: unknown) => onChange(list.map((old, i) => (i === index ? item : old)));
    const add = () => {
        setAdded(list.length);
        onChange([...list, emptyFor(itemSchema)]);
    };

    const body = (
        <div style={{ display: "grid", gap: asCards ? "8px" : "12px" }}>
            <Errors issues={issuesAt(issues, path)} />

            {list.map((item, index) => {
                const itemPath = [...path, index];
                const itemLabel = `${capitalize(one)} ${index + 1}`;
                const title = (asCards && summaryOf(item)) || itemLabel;
                const remove = () => {
                    if (asCards && !window.confirm(`Remove ${title}?`)) return;
                    onChange(list.filter((_, i) => i !== index));
                };
                const controls = (
                    <Controls
                        name={title}
                        first={index === 0}
                        last={index === list.length - 1}
                        onUp={() => move(index, index - 1)}
                        onDown={() => move(index, index + 1)}
                        onRemove={remove}
                    />
                );
                const node = (
                    <Node
                        schema={itemSchema}
                        value={item}
                        onChange={(next) => setAt(index, next)}
                        path={itemPath}
                        label={itemLabel}
                        issues={issues}
                        bare={asCards}
                    />
                );

                return asCards ? (
                    <Card
                        key={index}
                        title={title}
                        flagged={hasIssuesUnder(issues, itemPath)}
                        initiallyOpen={index === added}
                        controls={controls}
                    >
                        {node}
                    </Card>
                ) : (
                    <div key={index} style={{ display: "flex", gap: "8px", alignItems: "flex-end" }}>
                        <div style={{ flex: 1, minWidth: 0 }}>{node}</div>
                        {controls}
                    </div>
                );
            })}

            <div>
                <AddButton onClick={add}>{one}</AddButton>
            </div>
        </div>
    );

    return bare ? body : <Group label={label}>{body}</Group>;
}

function NullableNode({ inner, value, onChange, label, ...rest }: NodeProps & { inner: JsonSchema }) {
    if (value === null || value === undefined) {
        return (
            <div>
                <AddButton onClick={() => onChange(emptyFor(inner))}>{label.toLowerCase()}</AddButton>
            </div>
        );
    }

    return (
        <div style={{ display: "grid", gap: "8px", justifyItems: "start" }}>
            <div style={{ width: "100%" }}>
                <Node {...rest} schema={inner} value={value} onChange={onChange} label={label} />
            </div>
            <Button type="button" variant="quiet" onClick={() => onChange(null)}>
                Clear {label.toLowerCase()}
            </Button>
        </div>
    );
}

function ChoiceNode({
    variants,
    discriminator,
    value,
    onChange,
    label,
    ...rest
}: NodeProps & { variants: JsonSchema[]; discriminator?: string }) {
    const current = variantIndex(variants, discriminator, value);

    return (
        <div style={{ display: "grid", gap: "16px" }}>
            <div role="group" aria-label={`${label} type`} style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {variants.map((variant, index) => (
                    <Button
                        key={index}
                        type="button"
                        variant={index === current ? "primary" : "quiet"}
                        aria-pressed={index === current}
                        onClick={() => {
                            if (index !== current) onChange(switchVariant(value, variant));
                        }}
                    >
                        {variantLabel(variant, index, variants, discriminator)}
                    </Button>
                ))}
            </div>

            <Node {...rest} schema={variants[current]} value={value} onChange={onChange} label={label} />
        </div>
    );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
    return (
        <fieldset style={{ border: "none", margin: 0, padding: 0, minWidth: 0 }}>
            <legend
                style={{
                    padding: 0,
                    marginBottom: "8px",
                    fontFamily: font.body,
                    fontSize: "13px",
                    color: color.inkSecondary,
                }}
            >
                {label}
            </legend>
            <div style={{ paddingLeft: "16px", borderLeft: hairline(line.card) }}>{children}</div>
        </fieldset>
    );
}

function Card({
    title,
    flagged,
    initiallyOpen,
    controls,
    children,
}: {
    title: string;
    flagged: boolean;
    initiallyOpen: boolean;
    controls: ReactNode;
    children: ReactNode;
}) {
    const [open, setOpen] = useState(initiallyOpen);
    const Caret = open ? CaretDown : CaretRight;

    return (
        <div
            style={{
                backgroundColor: color.card,
                border: hairline(flagged ? color.pinkText : line.card),
                borderRadius: "10px",
            }}
        >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "6px 8px 6px 14px" }}>
                <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpen(!open)}
                    style={{
                        flex: 1,
                        minWidth: 0,
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "8px 0",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        textAlign: "left",
                        fontFamily: font.body,
                        fontSize: "15px",
                        color: color.ink,
                    }}
                >
                    <Caret weight="light" size={14} aria-hidden />
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</span>
                    {flagged && <span style={{ color: color.pinkText, fontSize: "13px" }}>needs attention</span>}
                </button>
                {controls}
            </div>

            {open && <div style={{ padding: "4px 14px 16px" }}>{children}</div>}
        </div>
    );
}

const iconButton: CSSProperties = { display: "inline-flex", alignItems: "center", padding: "7px 9px" };

function Controls({
    name,
    first,
    last,
    onUp,
    onDown,
    onRemove,
}: {
    name: string;
    first: boolean;
    last: boolean;
    onUp: () => void;
    onDown: () => void;
    onRemove: () => void;
}) {
    return (
        <div style={{ display: "flex", gap: "4px", flexShrink: 0 }}>
            <Button type="button" variant="quiet" style={iconButton} disabled={first} aria-label={`Move ${name} up`} onClick={onUp}>
                <ArrowUp weight="light" size={14} aria-hidden />
            </Button>
            <Button type="button" variant="quiet" style={iconButton} disabled={last} aria-label={`Move ${name} down`} onClick={onDown}>
                <ArrowDown weight="light" size={14} aria-hidden />
            </Button>
            <Button type="button" variant="quiet" style={iconButton} aria-label={`Remove ${name}`} onClick={onRemove}>
                <Trash weight="light" size={14} aria-hidden />
            </Button>
        </div>
    );
}

function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
    return (
        <Button
            type="button"
            variant="quiet"
            onClick={onClick}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
            <Plus weight="light" size={14} aria-hidden />
            Add {children}
        </Button>
    );
}

function Errors({ issues }: { issues: SaveIssue[] }) {
    if (issues.length === 0) return null;

    return (
        <div>
            {issues.map((issue, index) => (
                <p key={index} style={{ margin: "6px 0 0", fontFamily: font.body, fontSize: "13px", color: color.pinkText }}>
                    {issue.message}
                </p>
            ))}
        </div>
    );
}

function Note({ children }: { children: ReactNode }) {
    return <p style={{ margin: 0, fontFamily: font.body, fontSize: "14px", color: color.inkSecondary }}>{children}</p>;
}
