import { studioUser } from "@/lib/auth/server";
import { getSiteContent } from "@/lib/content/site";
import WorkRow from "@/components/work/WorkRow";
import DescriptionEditor from "@/components/work/DescriptionEditor";
import AddProjectForm from "@/components/work/AddProjectForm";
import InlineLink from "@/components/ui/InlineLink";
import Page from "@/components/ui/Page";
import PageHeader from "@/components/ui/PageHeader";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit work" };

export default async function StudioWorkPage() {
    const user = await studioUser();

    const { projects } = await getSiteContent();

    return (
        <Page>
            <PageHeader title="Edit projects">
                Signed in as {user.email}. Saving republishes immediately,
                so check it on{" "}
                <InlineLink href="/work">work</InlineLink>{" "}
                afterwards.
            </PageHeader>

            <AddProjectForm />

            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                {projects.map((project) => (
                    <WorkRow key={project.slug} project={project} variant="edit">
                        <DescriptionEditor
                            slug={project.slug}
                            initial={project.description}
                        />
                    </WorkRow>
                ))}
            </div>
        </Page>
    );
}
