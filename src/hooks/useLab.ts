import { useEffect, useState, useMemo } from 'react';
import { synthetic } from '../../engine/synthetic';
import type { Model, Frame, Job, Point } from '../../engine/lab';
import { useLabWorker } from './useLabWorker';
import workerURL from '../../engine/lesson.worker.ts?worker&url';
export function useLab(kind: Model['kind'], preset: string, rate = 0.3, k = 3) {
    const data = useMemo(() => synthetic(preset), [preset]);
    const [q, move] = useState<Point>([0.51, 0.49]);
    const [current, set] = useState<Frame>();
    const [playing, play] = useState(false);
    const [job, send] = useState<Job | null>(() => ({
        data,
        model: { kind, trees: [], rate, k },
        grow: true,
    }));
    const { error, retry } = useLabWorker(job, new URL(workerURL, location.href), (frame) => {
        set(frame);
        send(null);
        if (frame.done) play(false);
    });
    const step = () => {
        if (current && !current.done && !job) send({ data, model: current.model, grow: true });
    };
    useEffect(() => {
        if (!playing || job || !current || current.done) return;
        const timer = setTimeout(step, 400);
        return () => clearTimeout(timer);
    }, [playing, job, current]);
    return { data, q, move, current, playing, play, step, job, error, retry, send };
}
