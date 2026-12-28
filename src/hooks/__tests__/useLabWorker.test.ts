import { act, renderHook } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { useLabWorker } from '../useLabWorker';
import type { Job } from '../../../engine/lab';

test('superseded, timed out and duplicate replies cannot replace the current frame', () => {
    vi.useFakeTimers();
    const workers: Fake[] = [];
    class Fake {
        constructor() {
            workers.push(this);
        }
        id = 0;
        terminate = vi.fn();
        postMessage({ id }: { id: number }) {
            this.id = id;
        }
        onmessage!: (event: unknown) => void;
        reply() {
            this.onmessage({ data: { id: this.id, frame: { loss: this.id } } });
        }
    }
    vi.stubGlobal('Worker', Fake);
    try {
        const result = vi.fn();
        const url = new URL('https://example.invalid/lesson');
        const job: Job = {
            data: {
                X: [
                    [0, 0],
                    [1, 1],
                ],
                y: [0, 1],
            },
            model: { kind: 'forest', rate: 0, k: 3, trees: [] },
            grow: true,
        };
        const hook = renderHook((j: Job) => useLabWorker(j, url, result), { initialProps: job });
        hook.rerender({ ...job });
        expect(workers[0].terminate).toHaveBeenCalled();
        act(() => {
            workers[0].reply();
            vi.advanceTimersByTime(15000);
        });
        expect(hook.result.current.error).toContain('interrupted');
        act(() => hook.result.current.retry());
        act(() => {
            workers[1].reply();
            workers[2].reply();
            workers[2].reply();
        });
        expect(result).toHaveBeenCalledTimes(1);
        expect(result).toHaveBeenCalledWith({ loss: 3 });
        hook.unmount();
        expect(vi.getTimerCount()).toBe(0);
    } finally {
        vi.unstubAllGlobals();
        vi.useRealTimers();
    }
});
