// API client untuk backend NutriScan (FastAPI).
// Base URL default kosong -> request relatif "/api/..." diteruskan oleh proxy Vite
// (lihat vite.config.ts) ke http://localhost:8000. Bisa di-override via VITE_API_URL.

const API_BASE: string = (import.meta as any).env?.VITE_API_URL ?? "";

export interface ApiDetection {
  name: string;
  class_id: number;
  conf: number;
  xyxy: [number, number, number, number];
  grams: number;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  area_px: number;
  area_cm2: number | null;
  source: string;
  verified: boolean;
  portion_source: string;
  size_label: string;
  multiplier: number;
  area_ratio: number;
}

export interface AnalyzeResult {
  image_w: number;
  image_h: number;
  detections: ApiDetection[];
  totals: { kcal: number; protein_g: number; carbs_g: number; fat_g: number };
  images: {
    preprocessed: string;
    sobel: string;
    canny: string;
    kernels: Record<string, string>;
    harris: string;
    shi_tomasi: string;
    orb: string;
    orb_match: string;
    segmentation: string | null;
    nms_before: string;
    nms_after: string;
  };
  counts: {
    harris: number;
    shi_tomasi: number;
    orb: number;
    orb_match: number;
    nms_before: number;
    nms_after: number;
  };
}

export interface AnalyzeParams {
  conf: number;
  iou: number;
  denoise: string;
  denoiseK: number;
  doSharpen: boolean;
  sharpenAmt: number;
}

export async function analyzeImage(
  file: File,
  p: AnalyzeParams,
  signal?: AbortSignal,
): Promise<AnalyzeResult> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("conf", String(p.conf));
  fd.append("iou", String(p.iou));
  fd.append("denoise", p.denoise);
  fd.append("denoise_k", String(p.denoiseK));
  fd.append("do_sharpen", String(p.doSharpen));
  fd.append("sharpen_amt", String(p.sharpenAmt));

  const res = await fetch(`${API_BASE}/api/analyze`, {
    method: "POST",
    body: fd,
    signal,
  });
  if (!res.ok) {
    throw new Error(`Analisis gagal (${res.status} ${res.statusText})`);
  }
  return res.json();
}

// ─── Fitur tambahan: tracking buah real-time (webcam) ─────────────────────────
// Stream MJPEG & status di-akses langsung ke backend (bukan via proxy) supaya
// koneksi long-lived tidak ter-buffer. CORS backend = allow "*".
const DIRECT_BASE: string = API_BASE || "http://localhost:8000";
export const trackStreamUrl = `${DIRECT_BASE}/api/track-stream`;
export const trackStatusUrl = `${DIRECT_BASE}/api/track-status`;
export const fruitInfoUrl = `${DIRECT_BASE}/api/fruit-info`;

export interface FruitInfo {
  name: string;
  kcal_100g: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  serving_g: number;
  kcal_serving: number;
  source: string;
}
export interface LiveFruit {
  name: string;
  track_id: number;
  conf: number;
}
