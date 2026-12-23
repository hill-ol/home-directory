import { pageMetadata } from "@/lib/page-metadata";

export function generateMetadata() {
    return pageMetadata(
        "Readme",
        "About Olivia Hill: CS + Math student at Northeastern, software engineer co-op at Chewy, Generate product studio, and Northeastern Global Scholar who studied in London, Oakland, and Budapest.",
        "About Olivia Hill: CS + Math at Northeastern, co-op at Chewy, Global Scholar, builder.",
    );
}

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
