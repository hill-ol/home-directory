import { pageMetadata } from "@/lib/page-metadata";

export function generateMetadata() {
    return pageMetadata(
        "Work",
        "Projects by Olivia Hill: StyleBoard (AI fashion curation), CoopScout (co-op job aggregator), Toggo (trip planning app at Generate), Child Therapist Training Database (Khoury Excellence Award), and quantum computing research at The Mills Institute.",
        "Full-stack products and research tools by Olivia Hill, CS + Math student at Northeastern.",
    );
}

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
