import type { FurnitureItem } from "../../../store/useStore";

interface Point {
    x: number;
    z: number;
}

export const exportFloorPlan = (
    corners: Point[],
    furniture: FurnitureItem[],
    roomArea: number
) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    corners.forEach(p => {
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minZ = Math.min(minZ, p.z);
        maxZ = Math.max(maxZ, p.z);
    });

    const paddingMeters = 2;
    minX -= paddingMeters;
    maxX += paddingMeters;
    minZ -= paddingMeters;
    maxZ += paddingMeters;

    const widthMeters = maxX - minX;
    const heightMeters = maxZ - minZ;

    const PPM = 100;
    canvas.width = widthMeters * PPM;
    canvas.height = heightMeters * PPM;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const toScreen = (x: number, z: number) => {
        return {
            x: (x - minX) * PPM,
            y: (z - minZ) * PPM
        };
    };

    const drawText = (text: string, x: number, y: number, align: CanvasTextAlign = "center", baseline: CanvasTextBaseline = "middle", fontSize = 14, color = "#000") => {
        ctx.font = `${fontSize}px Arial`;
        ctx.fillStyle = color;
        ctx.textAlign = align;
        ctx.textBaseline = baseline;
        ctx.fillText(text, x, y);
    };

    furniture.forEach(item => {
        const w = (item.size ? item.size[0] : 1) * item.scale[0];
        const d = (item.size ? item.size[2] : 1) * item.scale[2];
        const cx = item.position[0];
        const cz = item.position[2];
        const rot = -item.rotation[1];

        ctx.save();
        const screenPos = toScreen(cx, cz);
        ctx.translate(screenPos.x, screenPos.y);
        ctx.rotate(rot);

        ctx.strokeStyle = "#666";
        ctx.lineWidth = 2;
        ctx.strokeRect(-w * PPM / 2, -d * PPM / 2, w * PPM, d * PPM);

        ctx.fillStyle = "rgba(200, 200, 200, 0.3)";
        ctx.fillRect(-w * PPM / 2, -d * PPM / 2, w * PPM, d * PPM);

        ctx.restore();
    });

    ctx.beginPath();
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 5;
    ctx.lineCap = "square";
    ctx.lineJoin = "miter";

    if (corners.length > 0) {
        const start = toScreen(corners[0].x, corners[0].z);
        ctx.moveTo(start.x, start.y);
        for (let i = 1; i < corners.length; i++) {
            const p = toScreen(corners[i].x, corners[i].z);
            ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.stroke();
    }

    const dimensionOffset = 0.8 * PPM;

    const drawDimension = (p1: Point, p2: Point) => {
        const s1 = toScreen(p1.x, p1.z);
        const s2 = toScreen(p2.x, p2.z);

        const dx = s2.x - s1.x;
        const dy = s2.y - s1.y;
        const len = Math.hypot(dx, dy);
        if (len < 1) return;

        let cx = 0, cz = 0;
        corners.forEach(c => { cx += c.x; cz += c.z });
        cx /= corners.length;
        cz /= corners.length;
        const screenCentroid = toScreen(cx, cz);

        const mx = (s1.x + s2.x) / 2;
        const my = (s1.y + s2.y) / 2;

        let nx = -dy / len;
        let ny = dx / len;

        const toCentroidX = screenCentroid.x - mx;
        const toCentroidY = screenCentroid.y - my;

        if (nx * toCentroidX + ny * toCentroidY > 0) {
            nx = -nx;
            ny = -ny;
        }

        const offX = nx * dimensionOffset;
        const offY = ny * dimensionOffset;

        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "#555";
        ctx.moveTo(s1.x, s1.y);
        ctx.lineTo(s1.x + offX * 1.2, s1.y + offY * 1.2);
        ctx.moveTo(s2.x, s2.y);
        ctx.lineTo(s2.x + offX * 1.2, s2.y + offY * 1.2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(s1.x + offX, s1.y + offY);
        ctx.lineTo(s2.x + offX, s2.y + offY);
        ctx.stroke();

        const drawTick = (x: number, y: number) => {
            const tickLen = 5;
            ctx.beginPath();
            ctx.moveTo(x - tickLen, y - tickLen);
            ctx.lineTo(x + tickLen, y + tickLen);
            ctx.stroke();
        };
        ctx.lineWidth = 2;
        drawTick(s1.x + offX, s1.y + offY);
        drawTick(s2.x + offX, s2.y + offY);

        const distMeters = Math.hypot(p2.x - p1.x, p2.z - p1.z);
        const distCm = Math.round(distMeters * 100);

        ctx.save();
        ctx.translate(mx + offX + nx * 15, my + offY + ny * 15);
        let angle = Math.atan2(dy, dx);
        if (angle > Math.PI / 2 || angle < -Math.PI / 2) {
            angle += Math.PI;
        }
        ctx.rotate(angle);
        drawText(distCm.toString(), 0, 0, "center", "middle", 16, "#000");
        ctx.restore();
    };

    for (let i = 0; i < corners.length; i++) {
        const p1 = corners[i];
        const p2 = corners[(i + 1) % corners.length];
        drawDimension(p1, p2);
    }

    const center = toScreen(
        corners.reduce((s, p) => s + p.x, 0) / corners.length,
        corners.reduce((s, p) => s + p.z, 0) / corners.length
    );
    drawText("ROOM 1", center.x, center.y - 15, "center", "middle", 18, "#333");
    drawText(`${roomArea.toFixed(2)} m²`, center.x, center.y + 15, "center", "middle", 14, "#666");


    const link = document.createElement("a");
    link.download = "floorplan_2d.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
};
