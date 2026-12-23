"use client";

import { useState } from "react";

import Binder from "@/components/coursework/Binder";
import BinderTabs from "@/components/coursework/BinderTabs";
import { COVER } from "@/components/coursework/semester";
import SemesterPills from "@/components/coursework/SemesterPills";
import SemesterSwitch from "@/components/coursework/SemesterSwitch";
import { useContent } from "@/components/providers/ContentProvider";
import BackLink from "@/components/ui/BackLink";
import FadeIn from "@/components/ui/FadeIn";
import Page from "@/components/ui/Page";
import PageHeader from "@/components/ui/PageHeader";
import { courseworkSubtitle } from "@/lib/content/bio-text";

export default function CourseworkPage() {
    const { bio, coursework: semesters } = useContent();
    const [selectedId, setSelectedId] = useState(COVER.id);
    const [direction, setDirection] = useState(1);

    const entries = [COVER, ...semesters];
    const active = semesters.find((s) => s.id === selectedId) ?? null;
    const activeId = active?.id ?? COVER.id;
    const indexOf = (id: string) => entries.findIndex((e) => e.id === id);

    const select = (id: string) => {
        setDirection(indexOf(id) >= indexOf(activeId) ? 1 : -1);
        setSelectedId(id);
    };

    const tabs = { entries, activeId, onSelect: select };

    return (
        <FadeIn>
            <Page maxWidth="760px">
                <BackLink href="/readme">back to readme</BackLink>

                <PageHeader title="Coursework">{courseworkSubtitle(bio)}</PageHeader>

                <div className="block md:hidden">
                    <SemesterPills {...tabs} variant="mobile" />
                    <SemesterSwitch active={active} activeId={activeId} direction={direction} variant="mobile" />
                </div>

                <div className="hidden md:block">
                    <Binder tabs={<BinderTabs {...tabs} variant="desktop" />}>
                        <SemesterSwitch active={active} activeId={activeId} direction={direction} variant="desktop" />
                    </Binder>
                </div>
            </Page>
        </FadeIn>
    );
}
