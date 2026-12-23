import { useState, type KeyboardEvent } from "react";
import { wrap } from "@/lib/math";

export type GalleryState = ReturnType<typeof useGallery>;

export function useGallery(count: number) {
    const [view, setView] = useState({ index: 0, direction: 1 });

    const select = (index: number) =>
        setView((v) => ({ index, direction: index >= v.index ? 1 : -1 }));
    const step = (by: number) =>
        setView((v) => ({ index: wrap(v.index + by, count), direction: by }));

    const onKeyDown = (event: KeyboardEvent) => {
        if (count < 2) return;
        if (event.key === "ArrowRight") step(1);
        else if (event.key === "ArrowLeft") step(-1);
        else return;
        event.preventDefault();
    };

    return { ...view, select, step, onKeyDown };
}
