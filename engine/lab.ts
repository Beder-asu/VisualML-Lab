export type Point = [number, number];
export type Data = { X: number[][]; y: number[] };
export type NodeModel = {
    feature: number;
    threshold: number;
    value: number;
    left?: NodeModel;
    right?: NodeModel;
};
export type Model = { kind: 'forest' | 'boost' | 'knn'; trees: NodeModel[]; rate: number; k: number };
export type Job = { data: Data; model: Model; grow: boolean };
export type Frame = {
    model: Model;
    grid: Uint8Array;
    accuracy: number;
    loss: number;
    wrong: number[];
    done: boolean;
};
export const resolution = 84;
export function validate({ X, y }: Data) {
    if (
        !X.length ||
        X.length !== y.length ||
        X.some((row) => row.length !== 2 || !row.every(Number.isFinite)) ||
        y.some((v) => v !== 0 && v !== 1) ||
        new Set(y).size !== 2
    )
        throw Error('Expected two finite features and binary labels for both classes.');
}
export function path(root: NodeModel, q: number[]) {
    const nodes = [root];
    while (root.left && root.right) {
        root = q[root.feature] <= root.threshold ? root.left : root.right;
        nodes.push(root);
    }
    return nodes;
}
export function value(root: NodeModel, q: number[]) {
    while (root.left && root.right) root = q[root.feature] <= root.threshold ? root.left : root.right;
    return root.value;
}
export function sigmoid(x: number) {
    const z = Math.exp(-Math.abs(x));
    return x >= 0 ? 1 / (1 + z) : z / (1 + z);
}

export function raster(predict: (q: Point) => number) {
    return Uint8Array.from({ length: resolution ** 2 }, (_, i) => {
        const v = predict([
            ((i % resolution) + 0.5) / resolution,
            1 - (Math.floor(i / resolution) + 0.5) / resolution,
        ]);
        return v === 0.5 ? 2 : Number(v > 0.5);
    });
}
