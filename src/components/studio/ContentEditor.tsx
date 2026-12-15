"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { saveContent } from "@/app/studio/content/actions";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import StatusText from "@/components/ui/StatusText";
import { useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import { accentText } from "@/lib/hover";
import { color, font } from "@/lib/theme";

/**
 * The JSON editor at `/studio/content`, one row at a time.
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
}: {
    contentKey: string;
    keys: readonly string[];
    initial: string;
    base: string;
}) {
    const [saved, setSaved] = useState(initial);
    const [value, setValue] = useState(initial);
    const [base, setBase] = useState(openedWith);
    const [error, setError] = useState<string | null>(null);
    const [justSaved, setJustSaved] = useState(false);
    const [pending, startTransition] = useTransition();

    const dirty = value !== saved;
    useUnsavedWarning(dirty);

    function onSave() {
        setError(null);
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

            <Field
                idPrefix="content"
                name={contentKey}
                label={`${contentKey} (JSON)`}
                multiline
                rows={28}
                value={value}
                onChange={setValue}
            />

            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <Button type="button" onClick={onSave} disabled={!dirty || pending}>
                    {pending ? "Saving…" : "Save"}
                </Button>

                <Button
                    type="button"
                    variant="quiet"
                    disabled={!dirty || pending}
                    onClick={() => { setValue(saved); setError(null); setJustSaved(false); }}
                >Revert</Button>

                <StatusText tone={error ? "error" : "neutral"}>
                    {error ?? (justSaved && !dirty ? "Saved." : dirty ? "Unsaved changes." : "")}
                </StatusText>
            </div>
        </div>
    );
}
