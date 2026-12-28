import { frame } from './forest';
self.onmessage = ({ data: { job, id } }) => {
    try {
        self.postMessage({ id, frame: frame(job) });
    } catch {
        self.postMessage({ id, error: true });
    }
};
