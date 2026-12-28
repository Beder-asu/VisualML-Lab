export function seeded(seed) {
    return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}

export function synthetic(name, seed = 42) {
    const random = seeded(seed);
    const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
    const size = { moons: 600, circles: 600, overlap: 500, nested: 800 }[name];
    if (!size) throw Error('Unknown preset');
    const X = [],
        y = [];
    while (X.length < size) {
        let label = X.length % 2;
        let x, v;
        if (name === 'nested') {
            x = random();
            v = random();
            const pocket = Math.hypot(x - 0.26, v - 0.62) < 0.145 || Math.hypot(x - 0.75, v - 0.34) < 0.16;
            label = Number(x > 0.5 !== pocket);
        } else if (name === 'overlap') {
            x = 0.35 + 0.3 * label + 0.16 * normal();
            v = 0.39 + 0.22 * label + 0.16 * normal();
        } else if (name === 'circles') {
            const theta = random() * 2 * Math.PI,
                radius = 0.19 + 0.19 * label + 0.042 * normal();
            x = 0.5 + radius * Math.cos(theta);
            v = 0.5 + radius * Math.sin(theta);
        } else {
            const theta = random() * Math.PI;
            x = 0.36 + 0.28 * label + 0.28 * Math.cos(theta) + 0.028 * normal();
            v = 0.43 + 0.14 * label + (label ? -1 : 1) * 0.28 * Math.sin(theta) + 0.028 * normal();
        }
        if (Math.min(x, v) < 0 || Math.max(x, v) > 1) continue;
        X.push([x, v]);
        y.push(label);
    }
    return { name, X, y, task: 'classification' };
}
