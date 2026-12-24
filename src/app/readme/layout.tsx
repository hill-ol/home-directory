import { content } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export function generateMetadata() {
    return pageMetadata("Readme", content.pages.readme);
}

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
