import { pageMetadata } from "@/lib/page-metadata";

export function generateMetadata() {
    return pageMetadata(
        "Coursework",
        "CS and Mathematics coursework at Northeastern University by Olivia Hill: from Discrete Structures and Algorithms (CS 5800) to Group Theory, Linear Algebra, and Quantum Computing, across semesters in Boston, Oakland, and Budapest.",
        "CS + Math coursework at Northeastern University, Class of 2028.",
    );
}

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
