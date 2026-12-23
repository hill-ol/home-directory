"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { saveContent } from "@/app/studio/content/actions";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import SchemaForm from "@/components/studio/SchemaForm";
import SaveBar from "@/components/ui/SaveBar";
import { useSave } from "@/hooks/useSave";
import { useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import type { JsonSchema } from "@/lib/form-schema";
import { accentText } from "@/lib/hover";
import type { SaveIssue } from "@/lib/content/save-result";
import { color, text } from "@/lib/theme";
import { capitalize } from "@/lib/strings";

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
    const saving = useSave();
    const [issues, setIssues] = useState<SaveIssue[]>([]);
    const [mode, setMode] = useState<"form" | "json">("form");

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
        setIssues([]);
        saving.save(
            () => saveContent(contentKey, value, base),
            (result) => {
                if (result.ok) {
                    setBase(result.base);
                    setSaved(value);
                } else {
                    setIssues(result.issues ?? []);
                }
            },
        );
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
                                ...text.meta,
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
                    label={capitalize(contentKey)}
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

            <SaveBar
                state={saving}
                dirty={dirty}
                republish
                onSave={onSave}
                onRevert={() => { setValue(saved); setIssues([]); }}
            />
        </div>
    );
}