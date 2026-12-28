import { test, expect } from 'vitest';
import { synthetic, seeded } from '../synthetic';
import { grow, probability as forest } from '../forest';
import { round, probability as boost } from '../boost';
import { neighbors } from '../knn';
import type { Data, Model } from '../lab';
for (const name of ['overlap', 'circles', 'nested', 'moons'])
    test(
        'held-out preset ' + name,
        () => {
            for (const seed of [42, 91, 123]) {
                const all = synthetic(name, seed),
                    rng = seeded(seed);
                const train: Data = { X: [], y: [] },
                    hold: Data = { X: [], y: [] };
                for (const c of [0, 1]) {
                    const rows = all.X.map((_, i) => i).filter((i) => all.y[i] === c);
                    for (let i = rows.length - 1; i > 0; i--) {
                        const j = Math.floor(rng() * (i + 1));
                        [rows[i], rows[j]] = [rows[j], rows[i]];
                    }
                    rows.forEach((id, i) => {
                        const target = i < Math.floor(rows.length / 5) ? hold : train;
                        target.X.push(all.X[id]);
                        target.y.push(c);
                    });
                }
                for (const kind of ['forest', 'boost', 'knn'] as const) {
                    if (
                        !{
                            forest: ['overlap', 'circles'],
                            boost: ['nested', 'moons'],
                            knn: ['moons', 'overlap'],
                        }[kind].includes(name)
                    )
                        continue;
                    const m: Model = { kind, k: 3, rate: 0.3, trees: [] };
                    for (let i = 1; i <= 25; i++) {
                        if (kind !== 'knn')
                            m.trees.push(kind === 'forest' ? grow(train, m, seed) : round(train, m));
                        if (![1, 5, 25].includes(i)) continue;
                        function metrics(d: Data) {
                            const p = d.X.map((q) =>
                                kind === 'boost'
                                    ? boost(m, q)
                                    : kind === 'forest'
                                      ? forest(m, q)
                                      : neighbors(train, q, 3).reduce((s, n) => s + train.y[n.id], 0) / 3,
                            );
                            return {
                                n: p.length,
                                accuracy: p.filter((v, j) => Number(v >= 0.5) === d.y[j]).length / p.length,
                                loss:
                                    kind === 'boost'
                                        ? -p.reduce((s, v, j) => s + Math.log(d.y[j] ? v : 1 - v), 0) /
                                          p.length
                                        : undefined,
                                disagreement:
                                    kind === 'forest' ? p.filter((v) => v > 0 && v < 1).length : undefined,
                            };
                        }
                        const result = metrics(hold);
                        console.log(
                            JSON.stringify({ kind, name, seed, i, train: metrics(train), hold: result }),
                        );
                        if (i === 25 || kind === 'knn') {
                            expect(result.accuracy).toBeGreaterThan(0.6);
                            if (kind === 'forest') expect(result.disagreement).toBeGreaterThan(0);
                            if (kind === 'boost') expect(result.loss).toBeLessThan(Math.log(2));
                        }
                        if (kind === 'knn') break;
                    }
                }
            }
        },
        30000,
    );
