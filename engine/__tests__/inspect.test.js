import { it, expect } from 'vitest';
import { inspect, rebuild, trace } from '../inspect';
import { initTreeState, stepDecisionTree } from '../algorithms/decisionTree';
for (const criterion of ['gini', 'entropy'])
    it('compares a ' + criterion + ' split without changing training', () => {
        const p = { criterion, maxDepth: 3, minSamplesSplit: 2 };
        const s = stepDecisionTree(
            initTreeState(
                'decisionTree',
                {
                    X: [
                        [0, 0],
                        [0, 0],
                        [0.6, 0],
                        [1, 0],
                    ],
                    y: [0, 0, 1, 1],
                },
                p,
            ),
            p,
        );
        const old = JSON.stringify(s);
        const split = inspect(s, '0', criterion);
        expect(split.cuts).toEqual([0.3, 0.8]);
        expect(split.preview(0).gain).toBe(criterion === 'gini' ? 0.5 : 1);
        const modified = rebuild(s, '0', 0.8, p);
        expect(trace(modified, [0.8, 0]).at(-1).samples).toBe(3);
        expect(trace(s.root, [0.8, 0]).at(-1).prediction).toBe(1);
        expect(JSON.stringify(s)).toBe(old);
        expect(() => rebuild(s, '0', 1, p)).toThrow();
    });
