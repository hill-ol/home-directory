export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function wrap(index: number, length: number): number {
    return ((index % length) + length) % length;
}
