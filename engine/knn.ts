import { type Data, type Job, type Frame, raster, validate } from './lab';
export function neighbors(data: Data, q: number[], k: number) {
    const nearest: { id: number; d: number }[] = [];
    data.X.forEach(([x, y], id) => {
        const d = (x - q[0]) ** 2 + (y - q[1]) ** 2;
        if (nearest.length === k && nearest[k - 1].d <= d) return;
        let i = nearest.length;
        while (i && nearest[i - 1].d > d) i--;
        nearest.splice(i, 0, { id, d });
        if (nearest.length > k) nearest.pop();
    });
    return nearest;
}

export function knnFrame({ data, model }: Job): Frame {
    validate(data);
    const k = model.k;
    if (!Number.isInteger(k) || k < 1 || k > data.y.length || k % 2 === 0)
        throw Error('Choose an odd K within the dataset.');
    const grid = raster((q) => neighbors(data, q, k).reduce((s, n) => s + data.y[n.id], 0) / k);
    return { model, grid, wrong: [], loss: 0, accuracy: 0, done: true };
}
