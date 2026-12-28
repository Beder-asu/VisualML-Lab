import { type Data, type Model, type NodeModel, type Job, type Frame, raster, value, validate } from './lab';
import { seeded } from './synthetic';
// Prefix sums let us evaluate every distinct midpoint without copying each candidate partition.
export function grow(data: Data, model: Model, seed = 42): NodeModel {
    const { X, y } = data;
    const random = seeded(seed + Math.imul(104729, model.trees.length));
    const rows = X.map(() => Math.floor(random() * y.length));
    function build(ids: number[], depth: number): NodeModel {
        const n = ids.length;
        const positives = ids.reduce((v, i) => v + y[i], 0);
        const leaf = { feature: -1, threshold: 0, value: Number(positives * 2 > n) };
        if (depth >= 6 || n < 4 || positives === 0 || positives === n) return leaf;
        const first = Number(random() > 0.5);
        for (const f of [first, 1 - first]) {
            const ordered = ids.slice().sort((a, b) => X[a][f] - X[b][f]);
            let best = 1e-12,
                split = 0,
                left = 0;
            for (let i = 1; i < n; i++) {
                left += y[ordered[i - 1]];
                if (X[ordered[i - 1]][f] === X[ordered[i]][f]) continue;
                const gain = left ** 2 / i + (positives - left) ** 2 / (n - i) - positives ** 2 / n;
                if (gain > best) {
                    best = gain;
                    split = i;
                }
            }
            if (split)
                return {
                    ...leaf,
                    feature: f,
                    threshold: (X[ordered[split - 1]][f] + X[ordered[split]][f]) / 2,
                    left: build(ordered.slice(0, split), depth + 1),
                    right: build(ordered.slice(split), depth + 1),
                };
        }
        return leaf;
    }
    return build(rows, 0);
}
export function probability(model: Model, q: number[]) {
    return model.trees.length ? model.trees.reduce((s, t) => s + value(t, q), 0) / model.trees.length : 0.5;
}
export function frame({ data, model, grow: advance }: Job): Frame {
    validate(data);
    if (advance) model = { ...model, trees: [...model.trees, grow(data, model)] };
    const predict = (q: number[]) => probability(model, q);
    const wrong: number[] = [];
    let loss = 0;
    data.X.forEach((row, i) => {
        const p = predict(row);
        if (p === 0.5 || Number(p > 0.5) !== data.y[i]) wrong.push(i);
        loss -= Math.log(Math.max(1e-15, data.y[i] ? p : 1 - p));
    });
    return {
        model,
        grid: raster(predict),
        wrong,
        loss: loss / data.y.length,
        accuracy: 1 - wrong.length / data.y.length,
        done: model.trees.length >= 50,
    };
}
