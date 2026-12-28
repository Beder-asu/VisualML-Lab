import { useState } from 'react';
import { type Frame, type NodeModel, value, path } from '../../../engine/lab';
import { action, panel } from '../../components/LabControls';
import { QueryPlot, colors, label } from '../../components/QueryPlot';
import type { Lab } from './LabLayout';
function miniature(n: NodeModel, route: NodeModel[], x = 64, y = 5, w = 32): React.ReactNode {
    const selected = route.includes(n);
    return (
        <g>
            {n.left &&
                n.right &&
                [n.left, n.right].map((child, i) => {
                    const cx = x + (i ? 1 : -1) * w;
                    return (
                        <g key={i}>
                            <line
                                x1={x}
                                x2={cx}
                                y1={y}
                                y2={y + 11}
                                stroke={route.includes(child) ? '#4338ca' : '#cbd5e1'}
                                strokeWidth={route.includes(child) ? 2 : 1}
                            />
                            {miniature(child, route, cx, y + 11, w / 2)}
                        </g>
                    );
                })}
            <circle
                cx={x}
                cy={y}
                r={selected ? 3 : 1.4}
                fill={n.left ? (selected ? '#4338ca' : '#94a3b8') : colors[n.value]}
            />
        </g>
    );
}
export function Forest({ lab, frame }: { lab: Lab; frame: Frame }) {
    const { data, q, move } = lab;
    const { trees } = frame.model,
        n = trees.length;
    const [pin, pick] = useState<number>(),
        [page, browse] = useState<number>();
    const selected = pin ?? n - 1,
        first = page ?? Math.floor((n - 1) / 9) * 9;
    const votes = trees.map((t) => value(t, q)),
        sum = votes.reduce((s, v) => s + v, 0);
    const nodes = path(trees[selected], q);
    return (
        <div className={panel}>
            <div role="status" className="flex flex-wrap justify-between gap-2">
                <strong className="text-lg">Forest · {label(sum / n)}</strong>
                <span>
                    {n - sum} A ({Math.round((100 * (n - sum)) / n)}%) · {sum} B (
                    {100 - Math.round((100 * (n - sum)) / n)}%) · {n} {n === 1 ? 'vote' : 'votes'}
                </span>
            </div>
            <div className="flex rounded-full overflow-hidden h-2 bg-orange-600">
                <div className="bg-blue-600" style={{ width: (100 * (n - sum)) / n + '%' }} />
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
                <div>
                    <h3 className="mb-3 font-semibold">Decision regions · gray marks ties</h3>
                    <QueryPlot data={data} q={q} change={move} grid={frame.grid} />
                </div>
                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-1">
                        <button className={action} disabled={!first} onClick={() => browse(first - 9)}>
                            Previous
                        </button>
                        <span>
                            {first + 1}–{Math.min(n, first + 9)} of {n}
                        </span>
                        <button
                            className={action}
                            disabled={first + 9 >= n}
                            onClick={() => browse(first + 9)}
                        >
                            Next
                        </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {trees.slice(first, first + 9).map((t, i) => (
                            <button
                                key={i + first}
                                className="rounded-lg border p-1 aria-pressed:border-indigo-600 aria-pressed:bg-indigo-50"
                                aria-pressed={selected === first + i}
                                onClick={() => {
                                    pick(i + first);
                                    browse(first);
                                }}
                            >
                                <svg viewBox="0 0 128 78">{miniature(t, path(t, q))}</svg>#{first + i + 1} ·{' '}
                                {label(votes[first + i])}
                            </button>
                        ))}
                    </div>
                    <div className="bg-indigo-50 p-3 rounded-lg">
                        <strong>
                            Tree {selected + 1} votes {label(votes[selected])}
                        </strong>
                        <svg viewBox="0 0 128 78" className="mx-auto w-full max-w-sm" aria-hidden="true">
                            {miniature(trees[selected], nodes)}
                        </svg>
                        <ol>
                            {nodes.slice(0, -1).map((a, i) => (
                                <li key={i}>
                                    {a.feature ? 'Y' : 'X'} {nodes[i + 1] === a.left ? '≤' : '>'}{' '}
                                    {a.threshold.toFixed(3)} → {nodes[i + 1] === a.left ? 'left' : 'right'}
                                </li>
                            ))}
                        </ol>
                        <button
                            className="mt-2 text-indigo-800 underline"
                            onClick={() => {
                                pick(undefined);
                                browse(undefined);
                            }}
                        >
                            Show newest
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
