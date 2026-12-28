import { useState } from 'react';
import { BaseLayout } from '../../components/BaseLayout';
import { action, panel, DatasetPicker, useExpansion } from '../../components/LabControls';
import { useLab } from '../../hooks/useLab';
import type { Model } from '../../../engine/lab';
import { getDefaultDataset } from '../../utils/layoutUtils';
import { Forest } from './Forest';

export type Lab = ReturnType<typeof useLab>;
import { Boost } from './Boost';
const config = {
    xgboost: { kind: 'boost', other: 'moons', title: 'XGBoost' },
    randomForest: { kind: 'forest', other: 'circles', title: 'Random Forest' },
} as const;
type Lesson = keyof typeof config;
export function LabLayout({ algorithm }: { algorithm: Lesson }) {
    const [preset, choose] = useState(getDefaultDataset(algorithm));
    const [version, reset] = useState(0);
    const [rate, setRate] = useState(0.3);
    return (
        <Experiment
            key={[preset, version, rate].join('-')}
            {...{ algorithm, preset, choose, rate, setRate }}
            reset={() => reset((v) => v + 1)}
        />
    );
}
function Experiment({
    algorithm,
    preset,
    choose,
    rate,
    setRate,
    reset,
}: {
    algorithm: Lesson;
    preset: string;
    choose: (v: string) => void;
    rate: number;
    setRate: (v: number) => void;
    reset: () => void;
}) {
    const { kind, other, title }: { kind: Model['kind']; other: string; title: string } = config[algorithm];
    const lab = useLab(kind, preset, rate);
    const { current, step, playing, play, job, error, retry } = lab;
    const { expanded, button } = useExpansion();
    const [code, setCode] = useState(false),
        [help, setHelp] = useState(false);
    const toggle = () => {
        if (!current?.done) play(!playing);
    };
    const controls = (
        <div className={panel}>
            <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-semibold text-lg">{title}</h2>
                <DatasetPicker
                    id={preset}
                    options={[getDefaultDataset(algorithm), other]}
                    onChange={choose}
                />
                {kind === 'forest' && button}
                {kind === 'boost' && (
                    <label>
                        Learning rate{' '}
                        <select className={action} value={rate} onChange={(e) => setRate(+e.target.value)}>
                            {[0.05, 0.1, 0.3, 0.5, 1].map((v) => (
                                <option key={v}>{v}</option>
                            ))}
                        </select>
                    </label>
                )}
            </div>
            <div className="flex flex-wrap gap-2 items-center">
                <button
                    className={action}
                    aria-pressed={playing}
                    onClick={toggle}
                    disabled={!current || current.done}
                >
                    {playing ? 'Pause' : 'Play'}
                </button>
                <button className={action} disabled={playing || !!job || current?.done} onClick={step}>
                    Step
                </button>
                <button className={action} onClick={reset}>
                    Reset
                </button>
                <span role="status">
                    {current?.model.trees.length ?? 0} {current?.model.trees.length === 1 ? 'tree' : 'trees'}{' '}
                    {job && !error ? ' · Calculating…' : ''}
                </span>
            </div>
            {error && (
                <div role="alert">
                    {error}{' '}
                    <button className={action} onClick={retry}>
                        Retry
                    </button>
                </div>
            )}
        </div>
    );
    return (
        <BaseLayout
            algorithm={algorithm}
            gridLayout={expanded ? 'full-width' : 'default'}
            showConceptPanel={!expanded}
            controlsSlot={controls}
            visualizationSlot={
                current ? (
                    kind === 'boost' ? (
                        <Boost lab={lab} frame={current} />
                    ) : (
                        <Forest lab={lab} frame={current} />
                    )
                ) : (
                    <p>{error ? 'Calculation paused' : 'Preparing the first example…'}</p>
                )
            }
            codePanelExpanded={code}
            onToggleCodePanel={() => setCode(!code)}
            helpModalOpen={help}
            onToggleHelp={() => setHelp(!help)}
            keyboardHandlers={{
                onStep: () => {
                    if (!playing) step();
                },
                onPlayPause: toggle,
                onReset: reset,
                onToggleHelp: () => setHelp(!help),
                onToggleCodePanel: () => setCode(!code),
            }}
        />
    );
}
