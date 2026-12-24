import { content } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export function generateMetadata() {
    return pageMetadata("Work", content.pages.work);
}

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
