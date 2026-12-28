import { useRef, useEffect } from 'react';
import { resolution, type Point, type Data } from '../../engine/lab';
export const colors = ['#2563eb', '#c2410c'];
export const label = (v: number) => (v === 0.5 ? 'Tie' : v > 0.5 ? 'B' : 'A');
export function QueryPlot({
    data,
    grid,
    q,
    change,
    links = [],
    wrong = [],
    split,
}: {
    data: Data;
    grid?: Uint8Array;
    q: Point;
    change: (p: Point) => void;
    links?: number[];
    wrong?: number[];
    split?: number[];
}) {
    const canvas = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const ctx = canvas.current?.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, resolution, resolution);
        grid?.forEach((v, i) => {
            ctx.fillStyle = ['#dbeafe', '#ffedd5', '#eef2f7'][v];
            ctx.fillRect(i % resolution, Math.floor(i / resolution), 1, 1);
        });
    }, [grid]);
    const clamp = (n: number) => Math.max(0, Math.min(1, n));
    const move = (e: React.PointerEvent<HTMLButtonElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        change([clamp((e.clientX - r.left) / r.width), clamp(1 - (e.clientY - r.top) / r.height)]);
    };
    return (
        <div className="mx-auto w-full max-w-[480px]">
            <button
                type="button"
                aria-label="Move query with arrows or pointer"
                className="relative block aspect-square w-full touch-none cursor-crosshair bg-slate-50 rounded-md ring-1 ring-gray-300 focus-visible:ring-4"
                onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    move(e);
                }}
                onPointerMove={(e) => {
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
                }}
                onKeyDown={(e) => {
                    if (!e.key.startsWith('Arrow')) return;
                    e.preventDefault();
                    e.stopPropagation();
                    const p: Point = [...q],
                        axis = Number(['ArrowUp', 'ArrowDown'].includes(e.key));
                    p[axis] = clamp(p[axis] + (['ArrowUp', 'ArrowRight'].includes(e.key) ? 0.01 : -0.01));
                    change(p);
                }}
            >
                <canvas
                    ref={canvas}
                    width={resolution}
                    height={resolution}
                    className="absolute inset-0 w-full h-full rounded-md"
                />
                <svg viewBox="0 0 400 400" className="relative w-full overflow-visible" aria-hidden="true">
                    {[80, 160, 240, 320].map((x) => (
                        <path
                            key={x}
                            d={'M0 ' + x + 'H400 M' + x + ' 0V400'}
                            stroke="#64748b"
                            opacity=".13"
                        />
                    ))}
                    {split && (
                        <line
                            x1={split[0] * 400}
                            x2={split[2] * 400}
                            y1={400 - 400 * split[1]}
                            y2={400 - 400 * split[3]}
                            stroke="#4338ca"
                            strokeDasharray="6 3"
                            strokeWidth="3"
                        />
                    )}
                    {links.map((i) => (
                        <line
                            key={i}
                            x1={q[0] * 400}
                            y1={400 - q[1] * 400}
                            x2={data.X[i][0] * 400}
                            y2={400 - data.X[i][1] * 400}
                            stroke="#1e293b"
                            strokeWidth="2"
                        />
                    ))}
                    {data.X.map(([x, y], i) => (
                        <g
                            key={i}
                            transform={'translate(' + x * 400 + ' ' + (400 - y * 400) + ')'}
                            fill={colors[data.y[i]]}
                            opacity={links.length && !links.includes(i) ? 0.48 : 0.9}
                        >
                            {data.y[i] ? <rect x="-3" y="-3" width="6" height="6" /> : <circle r="3.2" />}
                            {(wrong.includes(i) || links.includes(i)) && (
                                <circle
                                    r={wrong.includes(i) && links.length ? 10 : 6}
                                    stroke="#172554"
                                    fill="none"
                                    strokeWidth="1.4"
                                />
                            )}
                        </g>
                    ))}
                    <rect
                        x="-7"
                        y="-7"
                        width="14"
                        height="14"
                        fill="#111827"
                        stroke="white"
                        strokeWidth="2"
                        transform={'translate(' + q[0] * 400 + ' ' + (400 - q[1] * 400) + ') rotate(45)'}
                    />
                </svg>
            </button>
            <div className="flex flex-wrap justify-between text-xs mt-3 gap-2">
                <span className="text-blue-700">● Class A</span>
                <span className="text-orange-800">■ Class B</span>
                <span>◆ ({q.map((v) => v.toFixed(2)).join(', ')})</span>
            </div>
            <p className="text-xs text-gray-600 mt-2">
                Drag, tap or use arrow keys. X increases right, Y increases up (0–1).
            </p>
        </div>
    );
}
