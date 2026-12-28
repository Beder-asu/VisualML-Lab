import {
    initTreeState,
    stepDecisionTree,
    calculateGini,
    calculateEntropy,
} from './algorithms/decisionTree.js';
export function trace(root, q) {
    const nodes = [root];
    while (root.left) {
        root = q[root.feature] <= root.threshold ? root.left : root.right;
        nodes.push(root);
    }
    return nodes;
}
export function inspect(state, id, criterion) {
    const { X, y } = state.dataset;
    const all = [];
    function walk(n) {
        if (n.left) {
            all.push(n);
            walk(n.left);
            walk(n.right);
        }
    }
    walk(state.root);
    const node = all.find((n) => n.id === id) ?? all[0];
    if (!node) return null;
    const f = node.feature,
        bounds = [
            [0, 1],
            [0, 1],
        ];
    let cursor = state.root;
    while (cursor !== node) {
        const left = node.id.startsWith(cursor.left.id);
        bounds[cursor.feature][+left] = cursor.threshold;
        cursor = left ? cursor.left : cursor.right;
    }
    const rows = X.map((_, i) => i).filter((i) => trace(state.root, X[i]).includes(node));
    const xs = [...new Set(rows.map((i) => X[i][f]))].sort((a, b) => a - b);
    const cuts = xs.slice(1).map((x, i) => (x + xs[i]) / 2);
    const impurity = criterion === 'gini' ? calculateGini : calculateEntropy;
    function preview(index) {
        const t = cuts[index],
            groups = [rows.filter((i) => X[i][f] <= t), rows.filter((i) => X[i][f] > t)];
        const counts = groups.map((g) => g.filter((i) => y[i] === 1).length);
        const weighted =
            groups.reduce((v, g) => v + g.length * impurity(g.map((i) => y[i])), 0) / rows.length;
        const [a, b] = bounds[1 - f];
        return {
            groups,
            counts,
            weighted,
            gain: node.impurity - weighted,
            line: f ? [a, t, b, t] : [t, a, t, b],
        };
    }
    return { node, all, cuts, preview };
}
export function rebuild(state, id, t, params) {
    const { X, y } = state.dataset;
    const rows = X.map((_, i) => i).filter((i) => trace(state.root, X[i]).some((n) => n.id === id));
    function branch(indices, prefix, depth) {
        if (!indices.length) throw Error('Both branches need samples');
        const data = { X: indices.map((i) => X[i]), y: indices.map((i) => y[i]) };
        let local = initTreeState('decisionTree', data, params);
        while (!local.converged && local.currentDepth + depth < state.currentDepth)
            local = stepDecisionTree(local, params);
        function relabel(node) {
            if (!node) return null;
            return {
                ...node,
                id: prefix + node.id.slice(1),
                depth: node.depth + depth,
                left: relabel(node.left),
                right: relabel(node.right),
            };
        }
        return relabel(local.root);
    }
    function replace(n) {
        if (!n.left) return n;
        if (n.id !== id) return { ...n, left: replace(n.left), right: replace(n.right) };
        const left = rows.filter((i) => X[i][n.feature] <= t),
            right = rows.filter((i) => X[i][n.feature] > t);
        return {
            ...n,
            threshold: t,
            left: branch(left, id + '-L', n.depth + 1),
            right: branch(right, id + '-R', n.depth + 1),
        };
    }
    return replace(state.root);
}
