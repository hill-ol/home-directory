import { notFound } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import DesktopArranger from "@/components/studio/DesktopArranger";

export const dynamic = "force-dynamic";

export default async function StudioDesktopPage() {
    if (!(await currentUser())) notFound();
    return <DesktopArranger />;
}
