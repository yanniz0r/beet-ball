export function lightenColor(color: number, factor: number): number {
    const r = Math.min(255, ((color >> 16) & 0xff) + Math.round((255 - ((color >> 16) & 0xff)) * factor));
    const g = Math.min(255, ((color >> 8) & 0xff) + Math.round((255 - ((color >> 8) & 0xff)) * factor));
    const b = Math.min(255, (color & 0xff) + Math.round((255 - (color & 0xff)) * factor));
    return (r << 16) | (g << 8) | b;
}

export function darkenColor(color: number, factor: number): number {
    const r = Math.round(((color >> 16) & 0xff) * (1 - factor));
    const g = Math.round(((color >> 8) & 0xff) * (1 - factor));
    const b = Math.round((color & 0xff) * (1 - factor));
    return (r << 16) | (g << 8) | b;
}

/** Deterministic LCG pseudo-random (seeded) so results are the same every run. */
export function lcg(seed: number) {
    let s = seed | 0;
    return () => { s = (Math.imul(1664525, s) + 1013904223) | 0; return (s >>> 0) / 0xffffffff; };
}
