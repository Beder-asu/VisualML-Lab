interface TreeNode {
    id: string;
    depth: number;
    feature: number | null;
    threshold: number | null;
    prediction: number | null;
    samples: number;
    impurity: number;
    left: TreeNode | null;
    right: TreeNode | null;
}
interface TreeState {
    root: TreeNode;
    dataset: { X: number[][]; y: number[] };
    currentDepth: number;
}
interface TreeParams {
    criterion: string;
    maxDepth: number;
    minSamplesSplit: number;
}
export function trace(root: TreeNode, q: number[]): TreeNode[];
export function inspect(
    state: TreeState,
    id: string,
    criterion: string,
): null | {
    node: TreeNode;
    all: TreeNode[];
    cuts: number[];
    preview: (index: number) => {
        groups: number[][];
        counts: number[];
        weighted: number;
        gain: number;
        line: number[];
    };
};
export function rebuild(state: TreeState, id: string, t: number, params: TreeParams): TreeNode;
