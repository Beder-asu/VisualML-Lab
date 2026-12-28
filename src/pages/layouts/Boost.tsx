import { type Frame, value, sigmoid } from '../../../engine/lab';
import { QueryPlot } from '../../components/QueryPlot';
import { action, panel } from '../../components/LabControls';
import type { Lab } from './LabLayout';
export function Boost({ lab, frame }: { lab: Lab; frame: Frame }) {
    const { data, q, move, history, seek } = lab;
    const { trees, rate } = frame.model;
    const changes = trees.map((t) => rate * value(t, q)),
        score = changes.reduce((a, b) => a + b, 0),
        last = changes[changes.length - 1] ?? 0;
    const prob = sigmoid(score);
    return (
        <div className={panel}>
            <h3 className="font-semibold">Boosting timeline · select a round</h3>
            <div className="flex flex-wrap gap-1">
                {history.map((_, i) => (
                    <button
                        className={action}
                        key={i}
                        aria-label={'Round ' + i}
                        aria-pressed={trees.length === i}
                        onClick={() => seek(i)}
                    >
                        {i || 'Start'}
                    </button>
                ))}
            </div>
            <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(100%,255px),1fr))]">
                <div>
                    <h3 className="mb-3 font-semibold">Training errors · {frame.wrong.length} circled</h3>
                    <QueryPlot data={data} grid={frame.grid} q={q} change={move} wrong={frame.wrong} />
                </div>
                <div className="space-y-4">
                    <div className="p-4 bg-indigo-50 rounded-xl" role="status">
                        <p>Query prediction · Class {prob >= 0.5 ? 'B' : 'A'}</p>
                        <strong className="text-3xl text-indigo-900">{(prob * 100).toFixed(1)}%</strong>{' '}
                        probability of B
                        <div className="my-3 bg-blue-600 h-2 rounded-full overflow-hidden">
                            <div
                                className="h-full ml-auto bg-orange-600"
                                style={{ width: prob * 100 + '%' }}
                            />
                        </div>
                        <p>
                            {trees.length
                                ? 'This tree shifted the score by ' +
                                  last.toFixed(3) +
                                  ' from ' +
                                  (score - last).toFixed(3) +
                                  ' to ' +
                                  score.toFixed(3) +
                                  '.'
                                : 'Start at even odds. The 50% cutoff assigns ties to B.'}
                        </p>
                    </div>
                    <h3 className="font-semibold">How each tree moves the score</h3>
                    <div className="flex gap-1 items-center h-24 bg-gradient-to-b from-orange-50 to-blue-50 px-2 rounded-lg">
                        {changes.map((v, i) => (
                            <div
                                key={i}
                                style={{
                                    height:
                                        (Math.abs(v) / Math.max(...changes.map(Math.abs), 0.01)) * 48 + '%',
                                    transform: v >= 0 ? 'translateY(-50%)' : 'translateY(50%)',
                                }}
                                className={'flex-1 rounded-sm ' + (v >= 0 ? 'bg-orange-600' : 'bg-blue-600')}
                            />
                        ))}
                    </div>
                    <p>Orange pushes toward B. Blue pushes toward A.</p>
                    <p>Training log loss · {frame.loss.toFixed(4)}</p>
                </div>
            </div>
        </div>
    );
}
