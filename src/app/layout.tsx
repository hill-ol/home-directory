import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import MenuBar, { MobileNav } from "@/components/chrome/MenuBar";
import TakeWhatYouNeed from "@/components/chrome/TakeWhatYouNeed";
import { CommandPaletteProvider } from "@/components/providers/CommandPaletteProvider";
import MotionProvider from "@/components/providers/MotionProvider";
import { siteUrl } from "@/lib/site";
import { color } from "@/lib/theme";
import { siteContent } from "@/lib/content/site";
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

export const viewport: Viewport = {
    themeColor: color.cream,
};

export function generateMetadata(): Metadata {
    const { bio } = siteContent;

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

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {

    return (
        <html lang="en" className={`${heading.variable} ${body.variable}`}>
        <body>
        <a className="skip-link" href="#main-content">
            Skip to main content
        </a>

        <ContentProvider value={siteContent}>
            <MotionProvider>
                <CommandPaletteProvider>
                    <MenuBar />
                    <MobileNav />
                    <aside aria-label="Quick contact links">
                        <TakeWhatYouNeed />
                    </aside>

                    <div id="main-content" tabIndex={-1}>
                        {children}
                    </div>
                </CommandPaletteProvider>
            </MotionProvider>
        </ContentProvider>
        </body>
        </html>
    );
}