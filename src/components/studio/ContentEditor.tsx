"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { saveContent } from "@/app/studio/content/actions";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import SchemaForm from "@/components/studio/SchemaForm";
import StatusText from "@/components/ui/StatusText";
import { useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import type { JsonSchema } from "@/lib/form-schema";
import { accentText } from "@/lib/hover";
import type { SaveIssue } from "@/lib/save-result";
import { color, font } from "@/lib/theme";

/**
 * The content editor at `/studio/content`, one row at a time.
 *
 * The JSON text is the only state. The form reads it parsed and writes it
 * back formatted, so both views, the dirty check and the save all agree.
 *
 * Remounted per key by the page, so switching keys starts clean. Switching
 * with unsaved edits asks first: a client-side navigation does not fire
 * beforeunload, so useUnsavedWarning alone would not catch it.
 */
export default function ContentEditor({
    contentKey,
    keys,
    initial,
    base: openedWith,
    schema,
}: {
    contentKey: string;
    schema: JsonSchema;
    keys: readonly string[];
    initial: string;
    base: string;
}) {
    const [saved, setSaved] = useState(initial);
    const [value, setValue] = useState(initial);
    const [base, setBase] = useState(openedWith);
    const [error, setError] = useState<string | null>(null);
    const [justSaved, setJustSaved] = useState(false);
    const [issues, setIssues] = useState<SaveIssue[]>([]);
    const [mode, setMode] = useState<"form" | "json">("form");
    const [pending, startTransition] = useTransition();

    const dirty = value !== saved;
    const parsed = useMemo(() => {
        try {
            return { ok: true as const, data: JSON.parse(value) as unknown };
        } catch {
            return { ok: false as const };
        }
    }, [value]);
    useUnsavedWarning(dirty);

    function onSave() {
        setError(null);
        setIssues([]);
        setJustSaved(false);

        startTransition(async () => {
            const result = await saveContent(contentKey, value, base);

            if (result.ok) {
                setBase(result.base);
                setSaved(value);
                setJustSaved(true);
                return;
            }

            setError(result.error);
            setIssues(result.issues ?? []);
        });
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <nav aria-label="Content keys" style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px" }}>
                {keys.map((key) => {
                    const current = key === contentKey;
                    return (
                        <Link
                            key={key}
                            href={`/studio/content?key=${key}`}
                            aria-current={current ? "page" : undefined}
                            onClick={(event) => {
                                if (dirty && !current && !window.confirm("Discard your unsaved edits?")) {
                                    event.preventDefault();
                                }
                            }}
                            style={{
                                padding: "8px 0",
                                fontFamily: font.body,
                                fontSize: "15px",
                                color: current ? color.pinkText : color.inkSecondary,
                                textDecoration: current ? "underline" : "none",
                                textUnderlineOffset: "4px",
                                transition: "color 0.2s",
                            }}
                            {...(current ? {} : accentText)}
                        >
                            {key}
                        </Link>
                    );
                })}
            </nav>

            <div role="group" aria-label="Editor view" style={{ display: "flex", gap: "8px" }}>
                {(["form", "json"] as const).map((view) => (
                    <Button
                        key={view}
                        type="button"
                        variant={mode === view ? "primary" : "quiet"}
                        aria-pressed={mode === view}
                        disabled={view === "form" && !parsed.ok}
                        onClick={() => setMode(view)}
                    >
                        {view === "form" ? "Form" : "JSON"}
                    </Button>
                ))}
            </div>

            {mode === "form" && parsed.ok ? (
                <SchemaForm
                    schema={schema}
                    value={parsed.data}
                    onChange={(next) => setValue(JSON.stringify(next, null, 2))}
                    issues={issues}
                    label={contentKey.charAt(0).toUpperCase() + contentKey.slice(1)}
                />
            ) : (
                <Field
                    idPrefix="content"
                    name={contentKey}
                    label={`${contentKey} (JSON)`}
                    multiline
                    rows={28}
                    value={value}
                    onChange={setValue}
                />
            )}

            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <Button type="button" onClick={onSave} disabled={pending}>
                    {pending ? "Saving…" : "Save"}
                </Button>

                <Button
                    type="button"
                    variant="quiet"
                    disabled={!dirty || pending}
                    onClick={() => { setValue(saved); setError(null); setIssues([]); setJustSaved(false); }}
                >Revert</Button>

                <StatusText tone={error ? "error" : "neutral"}>
                    {error ?? (justSaved && !dirty ? "Saved." : dirty ? "Unsaved changes." : "")}
                </StatusText>
            </div>
        </div>
    );
}
