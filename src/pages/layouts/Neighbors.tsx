import { useMemo, useState, useEffect } from 'react';
import { neighbors } from '../../../engine/knn';
import { synthetic } from '../../../engine/synthetic';
import type { Point, Job, Frame } from '../../../engine/lab';
import { QueryPlot, colors } from '../../components/QueryPlot';
import { action, panel, DatasetPicker } from '../../components/LabControls';
import { BaseLayout } from '../../components/BaseLayout';
import { useLabWorker } from '../../hooks/useLabWorker';
import url from '../../../engine/lesson.worker.ts?worker&url';
export function Neighbors() {
    const [preset, choose] = useState('moons'),
        [q, move] = useState<Point>([0.49, 0.53]),
        [k, setK] = useState(3);
    const [code, setCode] = useState(false),
        [help, setHelp] = useState(false);
    const data = useMemo(() => synthetic(preset), [preset]);
    const cache = useMemo(() => new Map<number, Frame>(), [data]);
    const [, refresh] = useState(0);
    const current = cache.get(k);
    const job = useMemo<Job | null>(
        () => (current ? null : { data, model: { kind: 'knn', trees: [], rate: 0, k }, grow: false }),
        [data, k, current],
    );
    const { error, retry } = useLabWorker(job, new URL(url, location.href), (frame) => {
        cache.set(k, frame);
        refresh((x) => x + 1);
    });
    const list = neighbors(data, q, k);
    const sum = list.reduce((v, n) => v + data.y[n.id], 0);
    const [focus, highlight] = useState<number>();
    useEffect(() => highlight(undefined), [data, k, q]);
    function reset() {
        move([0.49, 0.53]);
        setK(3);
    }
    return (
        <BaseLayout
            algorithm="knn"
            codePanelExpanded={code}
            onToggleCodePanel={() => setCode(!code)}
            helpModalOpen={help}
            onToggleHelp={() => setHelp(!help)}
            keyboardHandlers={{
                onReset: reset,
                onToggleHelp: () => setHelp(!help),
                onToggleCodePanel: () => setCode(!code),
            }}
            controlsSlot={
                <div className={panel}>
                    <h2 className="font-semibold text-lg">K-nearest neighbors</h2>
                    <div className="flex flex-wrap gap-4 items-center">
                        <DatasetPicker
                            id={preset}
                            options={['moons', 'overlap']}
                            onChange={(v) => {
                                choose(v);
                                reset();
                            }}
                        />
                        <label>
                            Neighbors · K = {k}{' '}
                            <input
                                className="align-middle accent-indigo-600"
                                type="range"
                                min={1}
                                max={9}
                                step={2}
                                value={k}
                                onChange={(e) => setK(+e.target.value)}
                            />
                        </label>
                        <button className={action} onClick={reset}>
                            Reset
                        </button>
                    </div>
                </div>
            }
            visualizationSlot={
                <div className={panel}>
                    <div
                        className="flex flex-wrap justify-between bg-indigo-50 text-indigo-950 p-3 rounded-lg"
                        role="status"
                    >
                        <strong>Class {sum > k / 2 ? 'B' : 'A'}</strong>
                        <span>
                            {k - sum} votes for A · {sum} for B
                        </span>
                    </div>
                    {error ? (
                        <div role="alert">
                            {error}
                            <button className={action} onClick={retry}>
                                Retry
                            </button>
                        </div>
                    ) : (
                        !current && <p>Calculating regions…</p>
                    )}
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-5">
                        <QueryPlot
                            data={data}
                            q={q}
                            change={move}
                            grid={current?.grid}
                            links={list.map((n) => n.id)}
                            wrong={focus === undefined ? [] : [focus]}
                        />
                        <div>
                            <h3 className="font-semibold mb-2">Nearest first · Euclidean distance</h3>
                            {list.map(({ id, d }, i) => (
                                <button
                                    key={id}
                                    className="flex items-center gap-3 p-2 hover:bg-gray-50 w-full"
                                    onFocus={() => highlight(id)}
                                    onBlur={() => highlight(undefined)}
                                    onMouseEnter={() => highlight(id)}
                                    onMouseLeave={() => highlight(undefined)}
                                >
                                    <span>#{i + 1}</span>
                                    <span style={{ color: colors[data.y[id]] }}>
                                        {data.y[id] ? '■ B' : '● A'}
                                    </span>
                                    <span className="grow">
                                        <span
                                            style={{
                                                display: 'block',
                                                height: 6,
                                                borderRadius: 5,
                                                width: Math.sqrt(d / list[k - 1].d || 0) * 100 + '%',
                                                background: colors[data.y[id]],
                                            }}
                                        />
                                    </span>
                                    {Math.sqrt(d).toFixed(4)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            }
        />
    );
}
