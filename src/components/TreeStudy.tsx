import { useMemo, useState } from 'react';
import type { TreeParams, TreeState, TreeNode } from '../hooks/useTreeController';
import { inspect, rebuild, trace } from '../../engine/inspect';
import { raster, type Data, type Point } from '../../engine/lab';
import { QueryPlot } from './QueryPlot';
import { action, panel } from './LabControls';
export function TreeStudy({
    state,
    params,
    id,
    select,
    q,
    change,
    predict,
}: {
    state: TreeState;
    params: TreeParams;
    id: string;
    select: (id: string) => void;
    q: Point;
    change: (p: Point) => void;
    predict: boolean;
}) {
    const data: Data = state.dataset;
    const split = useMemo(() => inspect(state, id, params.criterion), [state, id, params]);
    const [choice, setChoice] = useState<number>();
    const [compare, setCompare] = useState(false);
    const index = choice ?? split?.cuts.indexOf(split.node.threshold!) ?? 0;
    const cut = split?.cuts[index];
    const original = state.root;
    const alternative = useMemo(
        () => (compare && split && cut !== undefined ? rebuild(state, split.node.id, cut, params) : null),
        [state, split, cut, compare, params],
    );
    function classify(root: TreeNode, row: number[]) {
        const nodes = trace(root, row);
        return nodes[nodes.length - 1].prediction!;
    }
    const originalGrid = useMemo(() => raster((row) => classify(original, row)), [original]);
    const grid = useMemo(
        () => (alternative ? raster((row) => classify(alternative, row)) : originalGrid),
        [alternative, originalGrid],
    );
    const accuracy = (n: TreeNode) =>
        ((100 * data.X.filter((x, i) => classify(n, x) === data.y[i]).length) / data.y.length).toFixed(1) +
        '%';
    const outcome = (n: TreeNode) => (classify(n, q) ? 'B' : 'A');
    const info = split?.preview(index);
    if (!predict && !split) return <p>Use Build and step once to create a split.</p>;
    return (
        <div className={panel}>
            {predict ? (
                <div aria-live="polite">
                    <strong>Prediction · Class {outcome(original)}</strong>
                    {trace(original, q).map((n) => (
                        <p key={n.id}>
                            {n.left ? (
                                <>
                                    {n.feature ? 'Y' : 'X'} = {q[n.feature!].toFixed(3)}{' '}
                                    {q[n.feature!] <= n.threshold! ? '≤' : '>'} {n.threshold!.toFixed(3)} →{' '}
                                    {q[n.feature!] <= n.threshold! ? 'left' : 'right'}
                                </>
                            ) : (
                                <>
                                    Leaf · {n.samples} training samples (
                                    {
                                        data.y.filter(
                                            (y, i) => y === 0 && trace(original, data.X[i]).includes(n),
                                        ).length
                                    }{' '}
                                    A,{' '}
                                    {
                                        data.y.filter(
                                            (y, i) => y === 1 && trace(original, data.X[i]).includes(n),
                                        ).length
                                    }{' '}
                                    B)
                                </>
                            )}
                        </p>
                    ))}
                </div>
            ) : (
                split &&
                info && (
                    <>
                        <label>
                            Inspect node{' '}
                            <select
                                className={action}
                                value={split.node.id}
                                onChange={(e) => select(e.target.value)}
                            >
                                {split.all.map((n) => (
                                    <option key={n.id}>{n.id}</option>
                                ))}
                            </select>
                        </label>
                        <label className="block">
                            Preview · {split.node.feature ? 'Y' : 'X'} ≤ {cut?.toFixed(4)}
                            <input
                                className="block w-full accent-indigo-600"
                                type="range"
                                value={index}
                                min={0}
                                max={split.cuts.length - 1}
                                onChange={(e) => {
                                    setChoice(+e.target.value);
                                    setCompare(false);
                                }}
                            />
                        </label>
                        <div aria-live="polite">
                            {info.groups.map((g, i) => (
                                <p key={i}>
                                    {i ? 'Right' : 'Left'} · {g.length - info.counts[i]} A / {info.counts[i]}{' '}
                                    B
                                </p>
                            ))}
                            <p>
                                Weighted {params.criterion} {info.weighted.toFixed(4)} · Gain{' '}
                                {info.gain.toFixed(4)}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button className={action} onClick={() => setCompare(!compare)}>
                                {compare ? 'Close comparison' : 'Compare modified tree'}
                            </button>
                            <button
                                className={action}
                                onClick={() => {
                                    setChoice(undefined);
                                    setCompare(false);
                                }}
                            >
                                Restore split
                            </button>
                        </div>
                        {alternative ? (
                            <p role="status">
                                Training accuracy {accuracy(original)} → {accuracy(alternative)} · Query{' '}
                                {outcome(original)} → {outcome(alternative)}
                            </p>
                        ) : (
                            <p>Dashed line previews the split. Colors show the original predictions.</p>
                        )}
                    </>
                )
            )}
            {alternative && (
                <div>
                    <h3>Original</h3>
                    <QueryPlot data={data} q={q} change={change} grid={originalGrid} />
                    <h3>Modified</h3>
                </div>
            )}
            <QueryPlot
                data={data}
                q={q}
                change={change}
                grid={grid}
                split={predict ? undefined : info?.line}
            />
        </div>
    );
}
