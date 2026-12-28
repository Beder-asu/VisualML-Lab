import { useEffect, useRef, useState } from 'react';
export const action =
    'rounded-lg border border-indigo-200 px-3 py-2 text-sm font-medium text-indigo-800 bg-white hover:bg-indigo-50 disabled:opacity-50 aria-pressed:bg-indigo-700 aria-pressed:text-white';
export const panel =
    'min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm space-y-4 text-sm text-gray-800';
const names: Record<string, string> = {
    'iris-2d': 'Iris · Setosa vs other',
    moons: 'Two Moons',
    overlap: 'Overlapping Blobs',
    nested: 'Nested Clusters',
    circles: 'Concentric Circles',
};
export function DatasetPicker({
    options,
    id,
    onChange,
}: {
    options: string[];
    id: string;
    onChange: (id: string) => void;
}) {
    return (
        <label className="min-w-0 text-sm font-medium">
            Dataset{' '}
            <select className={action + ' max-w-full'} value={id} onChange={(e) => onChange(e.target.value)}>
                {options.map((x) => (
                    <option value={x} key={x}>
                        {names[x]}
                    </option>
                ))}
            </select>
        </label>
    );
}
export function useExpansion() {
    const [expanded, set] = useState(false);
    const ref = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (!expanded) return;
        function exit(e: KeyboardEvent) {
            if (e.key === 'Escape' && !document.querySelector('[role=dialog]')) {
                set(false);
                ref.current?.focus();
            }
        }
        window.addEventListener('keydown', exit);
        return () => window.removeEventListener('keydown', exit);
    }, [expanded]);
    return {
        expanded,
        button: (
            <button
                type="button"
                className={action + (expanded ? ' ml-auto' : ' ml-auto hidden lg:block')}
                ref={ref}
                aria-expanded={expanded}
                onClick={() => set(!expanded)}
            >
                {expanded ? 'Exit expanded view' : 'Expand'}
            </button>
        ),
    };
}
