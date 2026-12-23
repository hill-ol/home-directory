export function wrap(index: number, length: number): number {
    return ((index % length) + length) % length;
}
