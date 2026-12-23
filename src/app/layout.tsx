import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import MenuBar, { MobileNav } from "@/components/chrome/MenuBar";
import TakeWhatYouNeed from "@/components/chrome/TakeWhatYouNeed";
import MotionProvider from "@/components/providers/MotionProvider";
import { siteUrl } from "@/lib/site";
import { color } from "@/lib/theme";
import { getSiteContent } from "@/lib/content/site";
import { ContentProvider } from "@/components/providers/ContentProvider";
import "./globals.css";
import { introWithClass, metaDescription } from "@/lib/content/bio-text";

const heading = localFont({
    src: "../fonts/Gloock-Regular.woff2",
    weight: "400",
    variable: "--font-heading",
    display: "swap",
    adjustFontFallback: false,
});

const body = localFont({
    src: "../fonts/PublicSans-Regular.woff2",
    weight: "400",
    variable: "--font-body",
    display: "swap",
    adjustFontFallback: false,
});

/*
 * generateMetadata rather than a static object, because the title,
 * description and OG alt all read bio atoms that now live in the database.
 * getSiteContent is request-cached, so this does not cost a second query.
 */
export const viewport: Viewport = {
    themeColor: color.cream,
};

export async function generateMetadata(): Promise<Metadata> {
    const { bio } = await getSiteContent();

    return {
        title: {
            default: bio.name,
            template: `%s | ${bio.name}`,
        },
        description: metaDescription(bio),
        keywords: [
            bio.name,
            "software engineer",
            bio.school,
            "CS Math",
            "full-stack",
            "Next.js",
            "TypeScript",
            "quantum computing",
            "co-op",
        ],
        authors: [{ name: bio.name, url: siteUrl }],
        creator: bio.name,
        openGraph: {
            type: "website",
            locale: "en_US",
            url: siteUrl,
            siteName: bio.name,
            title: bio.name,
            description: introWithClass(bio),
            images: [
                {
                    url: "/og",
                    width: 1200,
                    height: 630,
                    alt: `${bio.name}: ${bio.study}`,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: bio.name,
            description: introWithClass(bio),
            images: ["/og"],
        },
        icons: {
            icon: "/favicon.svg",
        },
        metadataBase: new URL(siteUrl),
    };
}

/*
 * Fetched once per render and handed to every client component through
 * ContentProvider. The alternative, each component importing src/content
 * directly, cannot work now that the content lives in Postgres: a client
 * component cannot await a query.
 */
export default async function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const content = await getSiteContent();

    return (
        <html lang="en" className={`${heading.variable} ${body.variable}`}>
        <body>
            <a className="skip-link" href="#main-content">
                Skip to main content
            </a>

            <ContentProvider value={content}>
                <MotionProvider>
                    <MenuBar />
                    <MobileNav />
                    <aside aria-label="Quick contact links">
                        <TakeWhatYouNeed />
                    </aside>

                    <div id="main-content" tabIndex={-1}>
                        {children}
                    </div>
                </MotionProvider>
            </ContentProvider>
        </body>
        </html>
    );
}
