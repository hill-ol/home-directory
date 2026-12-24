import { content } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export function generateMetadata() {
    return pageMetadata("Research", content.pages.research);
}

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
