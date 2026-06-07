import { useEffect, useState } from "react";
import { Play, Square, AlertTriangle, Apple, Activity } from "lucide-react";
import {
  trackStreamUrl, trackStatusUrl, fruitInfoUrl,
  type FruitInfo, type LiveFruit,
} from "../api";

// Tracking buah real-time via webcam (fitur tambahan, terpisah dari deteksi makanan).
// Backend (FastAPI) membuka webcam, menjalankan YOLOv8 COCO + ByteTrack, lalu
// men-stream MJPEG yang sudah ber-bounding-box. Frontend cukup menampilkan <img>.
export function FruitTracker() {
  const [streaming, setStreaming] = useState(false);
  const [startTs, setStartTs] = useState(0);
  const [info, setInfo] = useState<FruitInfo[]>([]);
  const [status, setStatus] = useState<{ fruits: LiveFruit[]; fps: number }>({ fruits: [], fps: 0 });
  const [imgError, setImgError] = useState(false);

  // Referensi gizi 3 buah (sekali saat mount).
  useEffect(() => {
    fetch(fruitInfoUrl).then((r) => r.json()).then((d) => setInfo(d.fruits)).catch(() => {});
  }, []);

  // Poll status buah yang sedang terlihat selama streaming.
  useEffect(() => {
    if (!streaming) return;
    const id = setInterval(() => {
      fetch(trackStatusUrl).then((r) => r.json()).then(setStatus).catch(() => {});
    }, 800);
    return () => clearInterval(id);
  }, [streaming]);

  const start = () => { setImgError(false); setStartTs(Date.now()); setStreaming(true); };
  const stop = () => { setStreaming(false); setStatus({ fruits: [], fps: 0 }); };

  // Hitung jumlah per nama buah dari status live.
  const counts: Record<string, number> = {};
  status.fruits.forEach((f) => { counts[f.name] = (counts[f.name] || 0) + 1; });
  const infoByName: Record<string, FruitInfo> = {};
  info.forEach((i) => { infoByName[i.name] = i; });

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Video live */}
        <div className="lg:col-span-3 rounded-2xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Activity size={15} className="text-primary" />
              <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>Webcam — Tracking Objek (Live)</span>
            </div>
            {streaming && (
              <span className="flex items-center gap-1.5 px-2 py-0.5 bg-red-50 text-red-600 border border-red-200 rounded-full" style={{ fontSize: "0.7rem" }}>
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" /> LIVE · {status.fps} FPS
              </span>
            )}
          </div>
          <div className="bg-black flex items-center justify-center" style={{ minHeight: 320 }}>
            {streaming ? (
              imgError ? (
                <div className="flex flex-col items-center gap-3 py-16 text-center px-6">
                  <AlertTriangle size={28} className="text-amber-400" />
                  <p style={{ fontSize: "0.875rem" }} className="text-amber-200">
                    Gagal membuka webcam. Pastikan kamera tidak dipakai aplikasi lain
                    & backend berjalan di <code>:8000</code>.
                  </p>
                </div>
              ) : (
                <img
                  src={`${trackStreamUrl}?t=${startTs}`}
                  alt="Webcam tracking buah"
                  className="w-full object-contain"
                  style={{ maxHeight: 480 }}
                  onError={() => setImgError(true)}
                />
              )
            ) : (
              <div className="flex flex-col items-center gap-3 py-16 text-center px-6">
                <Apple size={32} className="text-muted-foreground" />
                <p style={{ fontSize: "0.875rem" }} className="text-muted-foreground">
                  Klik <strong>Mulai Tracking</strong>, lalu arahkan objek ke webcam
                  (demo: pisang, apel, jeruk). Kotak akan mengikuti gerakannya.
                </p>
              </div>
            )}
          </div>
          <div className="px-4 py-3 border-t border-border flex items-center gap-2">
            {!streaming ? (
              <button onClick={start}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
                style={{ fontSize: "0.875rem", fontWeight: 600 }}>
                <Play size={15} /> Mulai Tracking
              </button>
            ) : (
              <button onClick={stop}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-xl hover:opacity-90 transition-opacity"
                style={{ fontSize: "0.875rem", fontWeight: 600 }}>
                <Square size={14} /> Stop
              </button>
            )}
            <p style={{ fontSize: "0.7rem" }} className="text-muted-foreground">
              Webcam dibuka oleh backend (laptop yang sama).
            </p>
          </div>
        </div>

        {/* Panel kanan: live + referensi gizi */}
        <div className="lg:col-span-2 space-y-4">
          {/* Buah terdeteksi live */}
          <div className="rounded-2xl border border-border bg-card p-4">
            <p style={{ fontSize: "0.8125rem", fontWeight: 600 }} className="text-foreground mb-2">Terdeteksi sekarang</p>
            {Object.keys(counts).length === 0 ? (
              <p style={{ fontSize: "0.8125rem" }} className="text-muted-foreground">
                {streaming ? "Belum ada objek terdeteksi…" : "Belum aktif."}
              </p>
            ) : (
              <div className="space-y-2">
                {Object.entries(counts).map(([name, n]) => {
                  const ni = infoByName[name];
                  return (
                    <div key={name} className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-muted/40 border border-border">
                      <span style={{ fontSize: "0.875rem", fontWeight: 600 }} className="text-foreground">{name} ×{n}</span>
                      {ni && (
                        <span style={{ fontSize: "0.75rem" }} className="text-muted-foreground">
                          {ni.kcal_100g} kkal/100g · ~{ni.kcal_serving} kkal/buah
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Gizi — hanya muncul untuk objek yang sudah terdeteksi & ter-track */}
          {info.filter((f) => counts[f.name]).length > 0 && (
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="px-4 py-3 border-b border-border">
                <p style={{ fontSize: "0.8125rem", fontWeight: 600 }}>Gizi Objek Terdeteksi (per 100 g)</p>
              </div>
              <div className="divide-y divide-border">
                {info.filter((f) => counts[f.name]).map((f) => (
                  <div key={f.name} className="px-4 py-2.5">
                    <div className="flex items-center justify-between">
                      <span style={{ fontSize: "0.8125rem", fontWeight: 600 }} className="text-foreground">{f.name}</span>
                      <span style={{ fontSize: "0.8125rem" }} className="text-foreground">{f.kcal_100g} kkal</span>
                    </div>
                    <p style={{ fontSize: "0.7rem" }} className="text-muted-foreground">
                      P {f.protein_g}g · K {f.carbs_g}g · L {f.fat_g}g · porsi ~{f.serving_g}g ({f.kcal_serving} kkal)
                    </p>
                    <p style={{ fontSize: "0.65rem" }} className="text-green-700">✔️ {f.source}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
