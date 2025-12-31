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

interface Point { x: number; z: number; }

export const isPointInPolygon = (point: Point, polygon: Point[]): boolean => {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i].x, yi = polygon[i].z;
        const xj = polygon[j].x, yj = polygon[j].z;

        const intersect = ((yi > point.z) !== (yj > point.z))
            && (point.x < (xj - xi) * (point.z - yi) / (yj - yi) + xi);
        if (intersect) inside = !inside;
    }
    return inside;
};

const doLineSegmentsIntersect = (p1: Point, p2: Point, q1: Point, q2: Point): boolean => {
    const ccw = (a: Point, b: Point, c: Point) => (c.z - a.z) * (b.x - a.x) > (b.z - a.z) * (c.x - a.x);
    return ccw(p1, q1, q2) !== ccw(p2, q1, q2) && ccw(p1, p2, q1) !== ccw(p1, p2, q2);
};

export const doPolygonsIntersect = (a: Point[], b: Point[]): boolean => {
    for (let i = 0; i < a.length; i++) {
        for (let j = 0; j < b.length; j++) {
            if (doLineSegmentsIntersect(
                a[i], a[(i + 1) % a.length],
                b[j], b[(j + 1) % b.length]
            )) return true;
        }
    }

    if (isPointInPolygon(a[0], b)) return true;

    if (isPointInPolygon(b[0], a)) return true;

    return false;
};

export const isPolygonContained = (inner: Point[], outer: Point[]): boolean => {
    for (const p of inner) {
        if (!isPointInPolygon(p, outer)) return false;
    }
    return true;
};

export const getRotatedRectPoints = (
    position: { x: number, z: number },
    size: { width: number, depth: number },
    rotation: number
): Point[] => {
    const halfW = size.width / 2;
    const halfD = size.depth / 2;

    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);

    const corners = [
        { x: -halfW, z: -halfD },
        { x: halfW, z: -halfD },
        { x: halfW, z: halfD },
        { x: -halfW, z: halfD },
    ];

    return corners.map(c => ({
        x: position.x + (c.x * cos - c.z * sin),
        z: position.z + (c.x * sin + c.z * cos)
    }));
};
