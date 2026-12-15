import Link from "next/link";
import { notFound } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import Page from "@/components/ui/Page";
import PageHeader from "@/components/ui/PageHeader";
import { color } from "@/lib/theme";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
    const user = await currentUser();

    if (!user) notFound();

    return (
        <Page>
            <PageHeader title="Studio">
                Signed in as {user.email}.{" "}
                <Link href="/studio/work" style={{ color: color.pinkText }}>
                    Edit projects
                </Link>,{" "}
                <Link href="/studio/desktop" style={{ color: color.pinkText }}>
                    arrange the desktop
                </Link>, or{" "}
                <Link href="/studio/content" style={{ color: color.pinkText }}>
                    edit any content
                </Link>.
            </PageHeader>
        </Page>
    );
}
