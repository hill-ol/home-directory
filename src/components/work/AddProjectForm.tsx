"use client";

import { useState } from "react";
import { addProject, type NewProject } from "@/app/studio/work/actions";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import TextIcon from "@/components/ui/TextIcon";
import { Plus } from "@phosphor-icons/react/ssr";
import StatusText from "@/components/ui/StatusText";
import { useSave } from "@/hooks/useSave";
import { color, text } from "@/lib/theme";

const EMPTY: NewProject = {
    slug: "", filename: "", title: "", tagline: "",
    description: "", period: "", role: "", stack: [],
    github: "", live: "",
};

type TextKey = Exclude<keyof NewProject, "stack">;

function slugify(title: string): string {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

export default function AddProjectForm() {
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState<NewProject>(EMPTY);
    const [stackText, setStackText] = useState("");
    const [slugTouched, setSlugTouched] = useState(false);
    const [added, setAdded] = useState<string | null>(null);
    const saving = useSave();

    const close = () => setOpen(false);

    const set = (key: TextKey, value: string) =>
        setForm((previous) => ({ ...previous, [key]: value }));

    const bind = (name: TextKey) => ({
        idPrefix: "add",
        name,
        value: form[name],
        onChange: (value: string) => set(name, value),
    });

    function onSubmit(event: React.FormEvent) {
        event.preventDefault();
        setAdded(null);

        const payload: NewProject = {
            ...form,
            slug: slugTouched ? form.slug : slugify(form.title),
            stack: stackText.split(",").map((s) => s.trim()).filter(Boolean),
        };

        saving.save(
            () => addProject(payload),
            (result) => {
                if (!result.ok) return;
                setForm(EMPTY);
                setStackText("");
                setSlugTouched(false);
                setAdded(payload.title);
                setOpen(false);
            },
        );
    }

    return (
        <div style={{
            marginBottom: "32px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
        }}>
            <Button size="md" onClick={() => { setOpen(true); setAdded(null); }}>
                <TextIcon icon={Plus} side="before" />Add a project
            </Button>

            <StatusText>{added ? `Added ${added}.` : ""}</StatusText>

            <Modal
                open={open}
                onClose={close}
                title="Add a project"
                closeLabel="Close add project"
            >
                <form
                    onSubmit={onSubmit}
                    style={{ display: "flex", flexDirection: "column", gap: "16px" }}
                >
                    <div style={{
                        display: "grid", gap: "16px",
                        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    }}>
                        <Field {...bind("title")} required />

                        <Field idPrefix="add" name="slug" required
                            hint="the URL, and the key research joins on"
                            value={slugTouched ? form.slug : slugify(form.title)}
                            onChange={(v) => { setSlugTouched(true); set("slug", v); }} />

                        <Field {...bind("filename")} required hint="a real extension, such as app.tsx" />

                        <Field {...bind("period")} required hint="such as Spring 2026" />

                        <Field {...bind("role")} required />

                        <Field idPrefix="add" name="stack"
                            hint="comma separated"
                            value={stackText}
                            onChange={setStackText} />

                        <Field {...bind("github")} type="url" hint="optional" />

                        <Field {...bind("live")} type="url" hint="optional" />
                    </div>

                    <Field {...bind("tagline")} required hint="one line, shown on the work list" />

                    <Field {...bind("description")} required multiline hint="the long prose on the project page" />

                    <p style={{
                        ...text.meta,
                        color: color.inkSecondary, margin: 0,
                    }}>
                        Goes to the top of the list, so it leads work, the mobile
                        grid and the sitemap. Its folder takes a free spot on the
                        desktop, which you can move at studio/desktop.
                    </p>

                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <Button type="submit" disabled={saving.pending}>
                            {saving.pending ? "Adding…" : "Add project"}
                        </Button>

                        <Button type="button" variant="quiet" disabled={saving.pending} onClick={close}>
                            Cancel
                        </Button>

                        <StatusText tone="error">{saving.error}</StatusText>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
