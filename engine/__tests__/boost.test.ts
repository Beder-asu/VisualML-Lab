import { it, expect } from 'vitest';
import { round, probability } from '../boost';
import { sigmoid, type Model } from '../lab';
it('matches two independently calculated regularized logistic rounds', () => {
    const data = {
        X: Array.from({ length: 16 }, (_, i) => [Number(i >= 8), 0]),
        y: Array.from({ length: 16 }, (_, i) => Number(i >= 8)),
    };
    const m: Model = { trees: [], kind: 'boost', rate: 0.3, k: 3 };
    expect(round(data, m, 1, 10).left).toBeUndefined();
    const t = round(data, m);
    expect(t.left?.value).toBeCloseTo(-4 / 3);
    expect(t.right?.value).toBeCloseTo(4 / 3);
    m.trees.push(t);
    const p = 1 / (1 + Math.exp(-0.4));
    expect(probability(m, [1, 0])).toBeCloseTo(p);
    const weight = (8 * (1 - p)) / (8 * p * (1 - p) + 1);
    m.trees.push(round(data, m));
    expect(probability(m, [1, 0])).toBeCloseTo(1 / (1 + Math.exp(-0.4 - 0.3 * weight)));
    expect([sigmoid(-1000), sigmoid(1000)]).toEqual([0, 1]);
});
