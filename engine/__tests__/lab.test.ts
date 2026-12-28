import { it, expect } from 'vitest';
import { synthetic } from '../synthetic';
import { validate, raster } from '../lab';
it('replays independent finite binary samples', () => {
    for (const name of ['moons', 'overlap', 'circles', 'nested']) {
        const a = synthetic(name),
            b = synthetic(name);
        validate(a);
        expect(a).toEqual(b);
        expect(a.X[0]).not.toBe(b.X[0]);
        expect(a.X.flat().every((x) => x >= 0 && x <= 1)).toBe(true);
    }
    expect(() => validate({ X: [[1, 2]], y: [] })).toThrow();
});
it('places high Y at the top of the decision map', () => {
    const grid = raster((q) => q[1]);
    expect(grid[0]).toBe(1);
    expect(grid[grid.length - 1]).toBe(0);
});
