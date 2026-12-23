import { studioUser } from "@/lib/auth/server";
import InlineLink from "@/components/ui/InlineLink";
import Page from "@/components/ui/Page";
import PageHeader from "@/components/ui/PageHeader";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
    const user = await studioUser();

    return (
        <Page>
            <PageHeader title="Studio">
                Signed in as {user.email}.{" "}
                <InlineLink href="/studio/work">
                    Edit projects
                </InlineLink>,{" "}
                <InlineLink href="/studio/desktop">
                    arrange the desktop
                </InlineLink>, or{" "}
                <InlineLink href="/studio/content">
                    edit any content
                </InlineLink>.
            </PageHeader>
        </Page>
    );
}
