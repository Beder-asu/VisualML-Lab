import {
    type Data,
    type Model,
    type NodeModel,
    type Job,
    type Frame,
    raster,
    value,
    validate,
    sigmoid,
} from './lab';
export const probability = (m: Model, q: number[]) =>
    sigmoid(m.trees.reduce((s, t) => s + m.rate * value(t, q), 0));
export function round(data: Data, model: Model, lambda = 1, gamma = 0.05) {
    const { X, y } = data;
    const p = X.map((x) => probability(model, x));
    const g = p.map((v, i) => v - y[i]),
        h = p.map((v) => v * (1 - v));
    const strength = (G: number, H: number) => (G * G) / (H + lambda);
    function build(ids: number[], depth: number): NodeModel {
        const G = ids.reduce((s, i) => s + g[i], 0),
            H = ids.reduce((s, i) => s + h[i], 0);
        const node = { feature: -1, threshold: 0, value: -G / (H + lambda) };
        if (depth === 3 || H < 2) return node;
        let best = 0;
        for (const f of [0, 1]) {
            const sorted = ids.slice().sort((a, b) => X[a][f] - X[b][f]);
            let gl = 0,
                hl = 0;
            for (let i = 1; i < ids.length; i++) {
                const a = sorted[i - 1],
                    b = sorted[i];
                gl += g[a];
                hl += h[a];
                if (X[a][f] === X[b][f] || hl < 1 || H - hl < 1) continue;
                const gain = 0.5 * (strength(gl, hl) + strength(G - gl, H - hl) - strength(G, H)) - gamma;
                if (gain > best) {
                    node.feature = f;
                    node.threshold = (X[a][f] + X[b][f]) / 2;
                    best = gain;
                }
            }
        }
        if (node.feature < 0) return node;
        const left = ids.filter((i) => X[i][node.feature] <= node.threshold);
        const right = ids.filter((i) => X[i][node.feature] > node.threshold);
        return { ...node, left: build(left, depth + 1), right: build(right, depth + 1) };
    }
    return build(
        X.map((_, i) => i),
        0,
    );
}
export function boostFrame({ data, model, grow }: Job): Frame {
    validate(data);
    if (grow) model = { ...model, trees: [...model.trees, round(data, model)] };
    const predict = (q: number[]) => probability(model, q);
    const wrong: number[] = [];
    let loss = 0;
    data.X.forEach((x, i) => {
        const p = predict(x);
        if (Number(p >= 0.5) !== data.y[i]) wrong.push(i);
        loss -= Math.log(Math.max(1e-15, data.y[i] ? p : 1 - p));
    });
    const last = model.trees[model.trees.length - 1];
    return {
        model,
        grid: raster((x) => Number(predict(x) >= 0.5)),
        wrong,
        accuracy: 1 - wrong.length / data.y.length,
        loss: loss / data.y.length,
        done: model.trees.length >= 30 || (!!last && last.feature === -1 && Math.abs(last.value) < 1e-10),
    };
}
