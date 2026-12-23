import { notFound } from "next/navigation";
import { studioUser } from "@/lib/auth/server";
import { getContentForWrite } from "@/lib/content";
import { CONTENT_KEYS, formSchemaFor, isContentKey } from "@/lib/content/schemas";
import ContentEditor from "@/components/studio/ContentEditor";
import Page from "@/components/ui/Page";
import PageHeader from "@/components/ui/PageHeader";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit content" };

export default async function StudioContentPage({
    searchParams,
}: {
    searchParams: Promise<{ key?: string }>;
}) {
    const user = await studioUser();

    const { key = CONTENT_KEYS[0] } = await searchParams;
    if (!isContentKey(key)) notFound();

    const data = await getContentForWrite(key);

    return (
        <Page>
            <PageHeader title="Edit content">
                Signed in as {user.email}. Every save is checked against the
                schema before it is stored, and republishes immediately.
            </PageHeader>

            <ContentEditor
                key={key}
                contentKey={key}
                keys={CONTENT_KEYS}
                initial={JSON.stringify(data, null, 2)}
                base={JSON.stringify(data)}
                schema={formSchemaFor(key)}
            />
        </Page>
    );
}
