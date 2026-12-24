import { content } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export function generateMetadata() {
    return pageMetadata("Coursework", content.pages.coursework);
}

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}