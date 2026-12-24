"use client";

import OrgTile from "@/components/desktop/OrgTile";
import { useContent } from "@/components/providers/ContentProvider";

export default function OrgIcons() {
    const { orgs } = useContent();
    return (
        <>
            {orgs.map((org) => (
                <OrgTile
                    key={org.label}
                    label={org.label}
                    src={org.src}
                    variant="desktop"
                    position={org.desktop}
                />
            ))}
        </>
    );
}
