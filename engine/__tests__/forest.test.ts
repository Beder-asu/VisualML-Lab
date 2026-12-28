import { expect, it } from 'vitest';
import { synthetic } from '../synthetic';
import { grow, probability } from '../forest';
import type { Model } from '../lab';
it('replays per-node random choices and counts every vote', () => {
    const data = synthetic('overlap'),
        m: Model = { trees: [], rate: 1, k: 3, kind: 'forest' };
    const t = grow(data, m);
    expect(t).toEqual(grow(data, m));
    expect(JSON.stringify(t)).toContain('"feature":1');
    expect(JSON.stringify(t)).toContain('"feature":0');
    m.trees = Array.from({ length: 25 }, (_, i) => ({ feature: -1, threshold: 0, value: +(i < 14) }));
    expect(probability(m, [0, 0])).toBe(14 / 25);
    m.trees = m.trees.slice(3);
    expect(probability(m, [0, 0])).toBe(0.5);
});

it('preserves bootstrap multiplicity and votes like an independent walk', () => {
    const data = synthetic('overlap');
    const model: Model = { trees: [], rate: 0.3, k: 3, kind: 'forest' };
    let seed = 42;
    const draws = data.y.map(() =>
        Math.floor(((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296) * data.y.length),
    );
    expect(new Set(draws).size).toBeLessThan(draws.length);
    const first = grow(data, model);
    const a = data.X.map((_, i) => (i === 0 ? 1 : 0));
    const weighted = { X: data.X, y: a };
    const leaf = grow(weighted, model);
    expect(leaf.value).toBe(Number(draws.filter((i) => i === 0).length > draws.length / 2));
    const drawn = new Set(draws);
    const selected = new Set([...drawn].slice(0, Math.floor(data.y.length / 2)));
    expect(grow({ ...data, y: data.X.map((_, i) => Number(selected.has(i))) }, model).value).toBe(1);
    model.trees.push(first);
    while (model.trees.length < 25) model.trees.push(grow(data, model));
    for (const row of data.X.filter((_, i) => i % 23 === 0)) {
        let votes = 0;
        for (let node of model.trees) {
            while (node.left && node.right)
                node = row[node.feature] > node.threshold ? node.right : node.left;
            votes += node.value;
        }
        expect(probability(model, row)).toEqual(votes / 25);
    }
});
