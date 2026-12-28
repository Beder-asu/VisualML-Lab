import type { Data } from './lab';
export function seeded(seed: number): () => number;
export function synthetic(name: string, seed?: number): Data & { name: string; task: string };
