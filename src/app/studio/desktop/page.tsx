import { notFound } from "next/navigation";
import { currentUser } from "@/lib/auth/server";
import DesktopArranger from "@/components/studio/DesktopArranger";

export const dynamic = "force-dynamic";
export const metadata = { title: "Arrange desktop" };

export default async function StudioDesktopPage() {
    if (!(await currentUser())) notFound();
    return <DesktopArranger />;
}
