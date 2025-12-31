export const getOffsetCorners = (points: { x: number; z: number }[], offset: number) => {
    if (points.length < 3) return points;

    const newPoints: { x: number; z: number }[] = [];
    const n = points.length;

    const edgeNormals: { x: number; z: number }[] = [];

    let cx = 0, cz = 0;
    points.forEach(p => { cx += p.x; cz += p.z; });
    cx /= n; cz /= n;
    const center = { x: cx, z: cz };

    for (let i = 0; i < n; i++) {
        const p1 = points[i];
        const p2 = points[(i + 1) % n];

        const dx = p2.x - p1.x;
        const dz = p2.z - p1.z;
        const length = Math.sqrt(dx * dx + dz * dz);

        let nx = -dz / length;
        let nz = dx / length;

        const midX = (p1.x + p2.x) / 2;
        const midZ = (p1.z + p2.z) / 2;
        const dirToCenterX = center.x - midX;
        const dirToCenterZ = center.z - midZ;

        if (nx * dirToCenterX + nz * dirToCenterZ > 0) {
            nx = -nx;
            nz = -nz;
        }

        edgeNormals.push({ x: nx, z: nz });
    }

    for (let i = 0; i < n; i++) {
        const prevIdx = (i - 1 + n) % n;
        const currIdx = i;

        const p = points[i];

        const n1 = edgeNormals[prevIdx];
        const n2 = edgeNormals[currIdx];

        const dist1 = offset;
        const dist2 = offset;

        const A1 = n1.x; const B1 = n1.z;
        const C1 = (p.x * n1.x + p.z * n1.z) + dist1;

        const A2 = n2.x; const B2 = n2.z;
        const C2 = (p.x * n2.x + p.z * n2.z) + dist2;

        const det = A1 * B2 - A2 * B1;

        if (Math.abs(det) < 0.0001) {
            newPoints.push({ x: p.x + n1.x * offset, z: p.z + n1.z * offset });
        } else {
            const newX = (B2 * C1 - B1 * C2) / det;
            const newZ = (A1 * C2 - A2 * C1) / det;
            newPoints.push({ x: newX, z: newZ });
        }
    }

    return newPoints;
};
