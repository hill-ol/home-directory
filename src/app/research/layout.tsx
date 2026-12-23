import { pageMetadata } from "@/lib/page-metadata";

export function generateMetadata() {
    return pageMetadata(
        "Research",
        "Undergraduate research by Olivia Hill: exploratory analysis of quantum computing frameworks for medical classification at The Mills Institute, and a Khoury Excellence Award-winning child therapist training database at Northeastern Oakland.",
        "Quantum computing research at The Mills Institute and Khoury Award-winning database research at Northeastern Oakland.",
    );
}

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
