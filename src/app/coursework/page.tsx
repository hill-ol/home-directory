"use client";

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
import { useGallery } from "@/hooks/useGallery";
import { courseworkSubtitle } from "@/lib/content/bio-text";
import { accent } from "@/lib/theme";

export default function CourseworkPage() {
    const { bio, coursework: semesters } = useContent();
    const entries = [COVER, ...semesters.map(({ id, label, accent: name }) => ({ id, label, ...accent[name] }))];
    const { index, direction, select } = useGallery(entries.length);

    const tabs = {
        entries,
        activeId: entries[index].id,
        onSelect: (id: string) => select(entries.findIndex((e) => e.id === id)),
    };
    const view = { active: semesters[index - 1] ?? null, direction };

    return (
        <Page maxWidth="760px">
            <FadeIn>
                <BackLink href="/readme">back to readme</BackLink>

                <PageHeader title="Coursework">{courseworkSubtitle(bio)}</PageHeader>

                <div className="block md:hidden">
                    <SemesterPills {...tabs} variant="mobile" />
                    <SemesterSwitch {...view} variant="mobile" />
                </div>

                <div className="hidden md:block">
                    <Binder tabs={<BinderTabs {...tabs} variant="desktop" />}>
                        <SemesterSwitch {...view} variant="desktop" />
                    </Binder>
                </div>
            </FadeIn>
        </Page>
    );
}