import { boostFrame } from './boost';
import { knnFrame } from './knn';
import { frame } from './forest';
self.onmessage = ({ data: { job, id } }) => {
    try {
        self.postMessage({
            id,
            frame:
                job.model.kind === 'knn'
                    ? knnFrame(job)
                    : job.model.kind === 'boost'
                      ? boostFrame(job)
                      : frame(job),
        });
    } catch {
        self.postMessage({ id, error: true });
    }
};
