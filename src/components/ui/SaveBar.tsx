import Button from "@/components/ui/Button";
import StatusText from "@/components/ui/StatusText";
import type { SaveState } from "@/hooks/useSave";

export default function SaveBar({
    state: { error, justSaved, pending, clear },
    dirty,
    onSave,
    onRevert,
    saveLabel = "Save",
    revertLabel = "Revert",
    unsaved = "Unsaved changes.",
    republish = false,
}: {
    state: SaveState;
    dirty: boolean;
    onSave: () => void;
    onRevert: () => void;
    saveLabel?: string;
    revertLabel?: string;
    unsaved?: string;
    republish?: boolean;
}) {
    return (
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <Button type="button" onClick={onSave} disabled={pending || (!dirty && !republish)}>
                {pending ? "Saving…" : saveLabel}
            </Button>

            <Button type="button" variant="quiet" disabled={!dirty || pending} onClick={() => { onRevert(); clear(); }}>
                {revertLabel}
            </Button>

            <StatusText tone={error ? "error" : "neutral"}>
                {error ?? (dirty ? unsaved : justSaved ? "Saved." : "")}
            </StatusText>
        </div>
    );
}
