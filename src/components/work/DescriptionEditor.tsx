"use client";

import { useState } from "react";
import { saveProjectDescription } from "@/app/studio/work/actions";
import Field from "@/components/ui/Field";
import SaveBar from "@/components/ui/SaveBar";
import { useSave } from "@/hooks/useSave";
import { useUnsavedWarning } from "@/hooks/useUnsavedWarning";

export default function DescriptionEditor({
    slug,
    initial,
}: {
    slug: string;
    initial: string;
}) {
    const [saved, setSaved] = useState(initial);
    const [value, setValue] = useState(initial);
    const saving = useSave();

    const dirty = value !== saved;
    useUnsavedWarning(dirty);

    return (
        <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "8px" }}>
            <Field
                idPrefix={slug}
                name="description"
                multiline
                value={value}
                onChange={setValue}
            />

            <SaveBar
                state={saving}
                dirty={dirty}
                onSave={() =>
                    saving.save(
                        () => saveProjectDescription(slug, value),
                        (result) => { if (result.ok) setSaved(value); },
                    )
                }
                onRevert={() => setValue(saved)}
            />
        </div>
    );
}
