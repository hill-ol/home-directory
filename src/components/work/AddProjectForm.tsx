"use client";

import { useState } from "react";
import { addProject, type NewProject } from "@/app/studio/work/actions";
import { Plus } from "@phosphor-icons/react/ssr";
import Button from "@/components/ui/Button";
import ButtonRow from "@/components/ui/ButtonRow";
import Field from "@/components/ui/Field";
import Modal from "@/components/ui/Modal";
import StatusText from "@/components/ui/StatusText";
import TextIcon from "@/components/ui/TextIcon";
import { useSave } from "@/hooks/useSave";
import { slugify } from "@/lib/strings";

type Form = Record<keyof NewProject, string>;

const EMPTY: Form = {
    slug: "", filename: "", title: "", tagline: "",
    description: "", period: "", role: "", stack: "",
    github: "", live: "",
};

export default function AddProjectForm() {
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState<Form>(EMPTY);
    const [added, setAdded] = useState<string | null>(null);
    const saving = useSave();

    const close = () => setOpen(false);
    const slug = form.slug || slugify(form.title);

    const bind = (name: keyof Form) => ({
        idPrefix: "add",
        name,
        value: form[name],
        onChange: (value: string) => setForm((previous) => ({ ...previous, [name]: value })),
    });

    function onSubmit(event: React.FormEvent) {
        event.preventDefault();

        const payload: NewProject = {
            ...form,
            slug,
            stack: form.stack.split(",").map((s) => s.trim()).filter(Boolean),
        };

        saving.save(
            () => addProject(payload),
            (result) => {
                if (!result.ok) return;
                setForm(EMPTY);
                setAdded(payload.title);
                setOpen(false);
            },
        );
    }

    return (
        <div style={{ marginBottom: "32px" }}>
            <ButtonRow>
                <Button size="md" onClick={() => { setOpen(true); setAdded(null); }}>
                    <TextIcon icon={Plus} side="before" />Add a project
                </Button>
                <StatusText>{added ? `Added ${added}.` : ""}</StatusText>
            </ButtonRow>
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
                        <Field {...bind("slug")} value={slug} required hint="the URL, and the key research joins on" />
                        <Field {...bind("filename")} required hint="a real extension, such as app.tsx" />
                        <Field {...bind("period")} required hint="such as Spring 2026" />
                        <Field {...bind("role")} required />
                        <Field {...bind("stack")} hint="comma separated" />
                        <Field {...bind("github")} type="url" hint="optional" />
                        <Field {...bind("live")} type="url" hint="optional" />
                    </div>
                    <Field {...bind("tagline")} required hint="one line, shown on the work list" />
                    <Field {...bind("description")} required multiline hint="the long prose on the project page" />
                    <ButtonRow>
                        <Button type="submit" disabled={saving.pending}>
                            {saving.pending ? "Adding…" : "Add project"}
                        </Button>
                        <Button variant="quiet" disabled={saving.pending} onClick={close}>
                            Cancel
                        </Button>
                        <StatusText tone="error">{saving.error}</StatusText>
                    </ButtonRow>
                </form>
            </Modal>
        </div>
    );
}