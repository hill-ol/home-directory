import { color } from "@/lib/theme";

export type StampPhoto = {
    src: string;
    alt: string;
    width: number;
    height: number;
    caption?: string;
};

const photo = (
    city: string,
    file: string,
    alt: string,
    { width = 1096, height = 1462, caption }: { width?: number; height?: number; caption?: string } = {},
): StampPhoto => ({
    src: `/stamps/${city}/${file}.jpg`,
    alt,
    width,
    height,
    ...(caption && { caption }),
});

export type Stamp = {
    city: string;
    country: string;
    detail: string;
    season: string;
    rotation: string;
    top: string;
    left: string;
    color: string;
    darkColor: string;
    // The first photo is the one on the stamp. Without photos it keeps the illustration.
    photos?: StampPhoto[];
    note?: string;
    link?: { label: string; href: string };
};

export const stamps: Stamp[] = [
    {
        city: "London",
        country: "United Kingdom",
        detail: "Global Scholar",
        season: "Fall 2024",
        rotation: "-6deg",
        top: "0px",
        left: "70px",
        color: "#C8B8E8",
        darkColor: "#9B84C8",
        photos: [
            photo("london", "phone-box", "A red telephone box overflowing with flowers beside a red post box"),
            photo("london", "tower", "Tower Bridge behind the walls of the Tower of London, a bird mid-flight"),
            photo("london", "the-mall", "Plane trees lining The Mall, autumn leaves on the path"),
            photo("london", "embankment", "Traffic on the Victoria Embankment between rows of trees, seen from above"),
        ],
    },
    {
        city: "Oakland",
        country: "United States",
        detail: "Global Scholar",
        season: "Spring 2025",
        rotation: "5deg",
        top: "70px",
        left: "200px",
        color: color.pink,
        darkColor: color.pinkDark,
        photos: [
            photo("oakland", "campus", "A grassy hillside under oak trees and a pink sunset sky"),
            photo("oakland", "bay-beach", "Sunset on a crowded beach with the San Francisco skyline across the bay", { width: 1950, height: 1462 }),
            photo("oakland", "yosemite", "Olivia and three friends at Tunnel View in Yosemite, El Capitan behind them", { width: 1950, height: 1462 }),
            photo("oakland", "lombard", "Olivia in a red hoodie at the top of Lombard Street, Coit Tower in the distance", { width: 1950, height: 1462 }),
            photo("oakland", "bakery", "Olivia grinning with a fresh loaf in a paper bag at a bakery"),
            photo("oakland", "muir-woods", "Mossy trees and a wooden cabin in Muir Woods"),
        ],
    },
    {
        city: "Budapest",
        country: "Hungary",
        detail: "Dialogue of Civilizations",
        season: "Summer 2025",
        rotation: "-4deg",
        top: "200px",
        left: "75px",
        color: "#A8D4C8",
        darkColor: "#6AAFA0",
        photos: [
            photo("budapest", "parliament", "The Hungarian Parliament under dramatic clouds, an equestrian statue in front"),
            photo("budapest", "danube", "Olivia and two friends hugging by the Danube at sunset"),
            photo("budapest", "new-york-cafe", "The gilded, frescoed ceiling and chandelier of the New York Café"),
            photo("budapest", "courtyard", "A sunlit courtyard café with yellow doors, vines and hanging lanterns"),
            photo("budapest", "shop", "Olivia trying on a pink scarf in a shop full of colourful clothes"),
        ],
        link: {
            label: "Read the story",
            href: "https://news.northeastern.edu/2025/08/08/math-heritage-hungary-northeastern-dialogue/",
        },
    },
    {
        city: "Boston",
        country: "United States",
        detail: "Home Base",
        season: "Fall 2025 - Spring 2028",
        rotation: "4deg",
        top: "320px",
        left: "190px",
        color: "#F5C8A0",
        darkColor: "#D4926A",
        photos: [
            photo("boston", "public-garden", "The Public Garden lagoon reflecting the Hancock Tower, willows overhead"),
            photo("boston", "huntington", "Brownstones and hydrangeas along Huntington Avenue, the Prudential behind"),
            photo("boston", "orchard", "Olivia smiling in an apple orchard with autumn hills behind", { width: 2000, height: 1333 }),
            photo("boston", "cape-cod", "Six friends leaning out from behind a Keep Off Rocks sign on Cape Cod", { width: 1098, height: 1462 }),
            photo("boston", "kd", "Olivia and two friends dressed in white at a KD event", { width: 974, height: 1462 }),
        ],
    },
];