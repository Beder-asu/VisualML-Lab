import { useEffect, useState, useRef } from 'react';
import type { Frame, Job } from '../../engine/lab';
export function useLabWorker(job: Job | null, url: URL, onResult: (frame: Frame) => void) {
    const [error, setError] = useState('');
    const [attempt, retry] = useState(0);
    const callback = useRef(onResult);
    callback.current = onResult;
    const serial = useRef(0);
    const href = url.href;
    useEffect(() => {
        setError('');
        if (!job) return;
        let worker: Worker | undefined,
            active = true;
        const id = ++serial.current;
        function stop() {
            active = false;
            clearTimeout(timer);
            worker?.terminate();
        }
        function fail() {
            if (active) {
                stop();
                setError('Calculation interrupted. Your last result is still available.');
            }
        }
        const timer = setTimeout(fail, 15000);
        try {
            worker = new Worker(href, { type: 'module' });
            worker.onerror = worker.onmessageerror = fail;
            worker.onmessage = ({ data }) => {
                if (!active || data.id !== id) return;
                if (!data.frame) return fail();
                stop();
                callback.current(data.frame);
            };
            worker.postMessage({ id, job });
        } catch {
            fail();
        }
        return stop;
    }, [job, href, attempt]);
    return { error, retry: () => retry((x) => x + 1) };
}
