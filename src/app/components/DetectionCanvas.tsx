import { useEffect, useRef } from "react";

interface Detection {
  name: string;
  conf: number;
  kcal: number;
  xyxy: [number, number, number, number];
  color: string;
}

interface DetectionCanvasProps {
  imageUrl: string;
  detections: Detection[];
}

export function DetectionCanvas({ imageUrl, detections }: DetectionCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);

      detections.forEach((det) => {
        const [x1, y1, x2, y2] = det.xyxy;
        const w = x2 - x1;
        const h = y2 - y1;

        // Box
        ctx.strokeStyle = det.color;
        ctx.lineWidth = 3;
        ctx.shadowColor = det.color;
        ctx.shadowBlur = 8;
        ctx.strokeRect(x1, y1, w, h);
        ctx.shadowBlur = 0;

        // Label bg
        const label = `${det.name} ${det.conf.toFixed(2)} | ${det.kcal.toFixed(0)} kkal`;
        ctx.font = "bold 14px Inter, sans-serif";
        const textW = ctx.measureText(label).width;
        ctx.fillStyle = det.color;
        const labelH = 22;
        const labelY = y1 > labelH + 4 ? y1 - labelH - 2 : y1 + 2;
        ctx.fillRect(x1, labelY, textW + 10, labelH);

        // Label text
        ctx.fillStyle = "#ffffff";
        ctx.fillText(label, x1 + 5, labelY + 15);
      });
    };
    img.src = imageUrl;
  }, [imageUrl, detections]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full object-contain rounded-xl"
      style={{ maxHeight: 480 }}
    />
  );
}
