import { expect, it } from 'vitest';
import { neighbors, knnFrame } from '../knn';
it('breaks cutoff ties by row and keeps coincident observations', () => {
    const data = {
        X: [
            [1, 0],
            [0, 1],
            [0, 0],
            [0, 0],
        ],
        y: [0, 1, 0, 1],
    };
    expect(neighbors(data, [0, 0], 3).map((x) => x.id)).toEqual([2, 3, 0]);
    expect(neighbors(data, [0.3, 0.4], 1)[0].d).toBeCloseTo(0.25);
});

it('rejects invalid K and agrees with an independent full sort at cell centers', () => {
    const data = {
        X: [
            [0, 0],
            [0.2, 0.8],
            [0.4, 0.5],
            [0.75, 0.3],
            [1, 1],
        ],
        y: [0, 0, 1, 1, 1],
    };
    const frame = (k: number) =>
        knnFrame({ data, model: { kind: 'knn', trees: [], rate: 0, k }, grow: false });
    for (const k of [0, 2, 7, 1.5]) expect(() => frame(k)).toThrow();
    for (const k of [1, 3, 5]) {
        const { grid } = frame(k);
        const w = Math.sqrt(grid.length);
        for (let i = 0; i < grid.length; i += 113) {
            const x = ((i % w) + 0.5) / w,
                y = 1 - (Math.floor(i / w) + 0.5) / w;
            const ranked = data.X.map(([u, v], id) => ({ id, d: Math.hypot(x - u, y - v) })).sort(
                (a, b) => a.d - b.d || a.id - b.id,
            );
            const votes = ranked.slice(0, k).reduce((s, n) => s + data.y[n.id], 0);
            expect(grid[i]).toBe(Number(votes > k / 2));
        }
    }
});
