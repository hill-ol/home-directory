"use client";

import OrgTile from "@/components/desktop/OrgTile";
import { useContent } from "@/components/providers/ContentProvider";
import type { Position } from "@/lib/content/schemas";

// `positions` (by label) overrides the stored ones, for /studio/desktop.
export default function OrgIcons({ positions }: { positions?: Record<string, Position> }) {
    const { orgs } = useContent();
    return (
        <>
            {orgs.map((org) => (
                <OrgTile
                    key={org.label}
                    label={org.label}
                    src={org.src}
                    variant="desktop"
                    position={positions?.[org.label] ?? org.desktop}
                />
            ))}
        </>
    );
}
