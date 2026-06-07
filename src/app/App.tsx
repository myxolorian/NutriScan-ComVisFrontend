import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Upload, Camera, Zap, AlertTriangle,
  Utensils, FlaskConical, Cpu, Ruler,
  Flame, Dumbbell, Wheat, Droplets,
  X, ImageIcon, ChevronRight, ArrowRight,
  Scale, Scan, Brain, Database, Loader2,
} from "lucide-react";
import { Sidebar } from "./components/Sidebar";
import { NutritionPieChart } from "./components/NutritionChart";
import { DetectionCanvas } from "./components/DetectionCanvas";
import { FruitTracker } from "./components/FruitTracker";
import { analyzeImage, type AnalyzeResult } from "./api";

// Demo image bundled lokal (di public/) -> andal & tanpa internet. Ganti sesuka hati.
const DEMO_IMAGE = "/test-food.jpg";

const PALETTE = ["#f97316", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#14b8a6"];

// Sumber panjang -> label pendek utk badge (mis. "USDA FNDDS (Caesar salad)" -> "USDA FNDDS")
const sourceShort = (s: string) => (s ? s.split(" (")[0] : "");

type Tab = "detection" | "filter" | "features" | "portion";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "detection", label: "Deteksi & Nutrisi", icon: <Utensils size={15} /> },
  { id: "filter", label: "Filtering & Edge", icon: <FlaskConical size={15} /> },
  { id: "features", label: "Fitur & NMS", icon: <Cpu size={15} /> },
  { id: "portion", label: "Estimasi Porsi", icon: <Ruler size={15} /> },
];

// ─── Landing Page ─────────────────────────────────────────────────────────────

function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-4 border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
            <span style={{ fontSize: "1rem" }}>🍱</span>
          </div>
          <span style={{ fontSize: "0.9375rem", fontWeight: 700 }} className="text-foreground">NutriScan</span>
        </div>
        <button
          onClick={onStart}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
          style={{ fontSize: "0.875rem" }}
        >
          Buka Aplikasi <ArrowRight size={14} />
        </button>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 relative">
        {/* bg decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[10%] w-96 h-96 rounded-full opacity-10"
            style={{ background: "radial-gradient(circle, #f97316, transparent)" }} />
          <div className="absolute bottom-[-5%] right-[5%] w-80 h-80 rounded-full opacity-10"
            style={{ background: "radial-gradient(circle, #3b82f6, transparent)" }} />
          <div className="absolute top-[30%] right-[20%] w-48 h-48 rounded-full opacity-8"
            style={{ background: "radial-gradient(circle, #22c55e, transparent)" }} />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-orange-50 border border-orange-200 rounded-full mb-6">
            <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
            <span style={{ fontSize: "0.8125rem" }} className="text-orange-700">YOLOv8 · UEC-Food Dataset · Classical CV</span>
          </div>

          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, lineHeight: 1.15 }} className="text-foreground mb-5">
            Deteksi Makanan &{" "}
            <span style={{ background: "linear-gradient(135deg, #f97316, #ea580c)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Kalori Otomatis
            </span>
          </h1>

          <p style={{ fontSize: "1.0625rem", lineHeight: 1.7 }} className="text-muted-foreground mb-10 max-w-xl mx-auto">
            Foto makananmu, dan biarkan AI mengidentifikasi hidangan serta menghitung estimasi kalori dan nilai gizi secara real-time.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onStart}
              className="flex items-center gap-2.5 px-7 py-3.5 bg-primary text-primary-foreground rounded-2xl shadow-lg hover:opacity-90 transition-opacity"
              style={{ fontSize: "1rem", fontWeight: 600 }}
            >
              <Scan size={18} />
              Mulai Deteksi Sekarang
              <ChevronRight size={16} />
            </motion.button>
            <button
              className="flex items-center gap-2 px-5 py-3.5 border border-border rounded-2xl text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-all"
              style={{ fontSize: "0.9375rem" }}
            >
              <ImageIcon size={16} />
              Lihat Demo
            </button>
          </div>
        </motion.div>

      </section>

      {/* How it works */}
      <section className="px-8 py-16 border-t border-border bg-muted/20">
        <div className="max-w-4xl mx-auto">
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700 }} className="text-foreground text-center mb-2">Cara Kerja</h2>
          <p style={{ fontSize: "0.9rem" }} className="text-muted-foreground text-center mb-10">Pipeline lengkap dari foto ke estimasi kalori</p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            {[
              { icon: <Upload size={22} className="text-blue-500" />, bg: "bg-blue-50", step: "1", title: "Upload Foto", desc: "Unggah foto makananmu atau ambil langsung dari kamera" },
              { icon: <Brain size={22} className="text-purple-500" />, bg: "bg-purple-50", step: "2", title: "Deteksi YOLOv8", desc: "Model mengenali jenis hidangan secara keseluruhan" },
              { icon: <Scale size={22} className="text-green-500" />, bg: "bg-green-50", step: "3", title: "Estimasi Porsi", desc: "Classical CV memperkirakan ukuran porsi dari area piksel" },
              { icon: <Database size={22} className="text-orange-500" />, bg: "bg-orange-50", step: "4", title: "Lookup Nutrisi", desc: "Hasil dicocokkan ke database TKPI/USDA/MEXT" },
            ].map((s) => (
              <div key={s.step} className="flex flex-col items-center text-center gap-3">
                <div className={`w-12 h-12 rounded-2xl ${s.bg} flex items-center justify-center`}>{s.icon}</div>
                <div>
                  <p style={{ fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.08em" }} className="text-muted-foreground uppercase mb-0.5">LANGKAH {s.step}</p>
                  <p style={{ fontSize: "0.9375rem", fontWeight: 600 }} className="text-foreground mb-1">{s.title}</p>
                  <p style={{ fontSize: "0.8125rem", lineHeight: 1.6 }} className="text-muted-foreground">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-8 py-14 border-t border-border bg-card text-center">
        <h2 style={{ fontSize: "1.375rem", fontWeight: 700 }} className="text-foreground mb-3">Siap mencoba?</h2>
        <p style={{ fontSize: "0.9rem" }} className="text-muted-foreground mb-6">Upload foto makananmu sekarang dan dapatkan informasi nutrisi dalam hitungan detik.</p>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onStart}
          className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-primary text-primary-foreground rounded-2xl hover:opacity-90 transition-opacity shadow-lg"
          style={{ fontSize: "0.9375rem", fontWeight: 600 }}
        >
          <Zap size={16} />
          Get Started
        </motion.button>
      </section>

      <footer className="px-8 py-4 border-t border-border text-center">
        <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground">
          ⚠️ Estimasi kalori bersifat aproksimasi — bukan pengganti konsultasi ahli gizi.
        </p>
      </footer>
    </div>
  );
}

// ─── Components ───────────────────────────────────────────────────────────────

function MetricCard({ icon, label, value, sub, color }: {
  icon: React.ReactNode; label: string; value: string; sub?: string; color: string;
}) {
  return (
    <div className="rounded-2xl p-4 flex items-start gap-3 border border-border bg-card">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        {icon}
      </div>
      <div>
        <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground">{label}</p>
        <p style={{ fontSize: "1.25rem", fontWeight: 700 }} className="text-foreground leading-tight">{value}</p>
        {sub && <p style={{ fontSize: "0.7rem" }} className="text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}

function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground">
      <Loader2 size={28} className="animate-spin text-primary" />
      <p style={{ fontSize: "0.875rem" }}>{label ?? "Menganalisis…"}</p>
    </div>
  );
}

// ─── Upload Zone ─────────────────────────────────────────────────────────────

function UploadZone({ onImageLoad, source }: { onImageLoad: (url: string, file: File) => void; source: "Upload" | "Webcam" }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file: File) => onImageLoad(URL.createObjectURL(file), file);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith("image/")) handleFile(f);
  }, []);

  const useDemo = async () => {
    const blob = await (await fetch(DEMO_IMAGE)).blob();
    handleFile(new File([blob], "demo.jpg", { type: blob.type || "image/jpeg" }));
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`relative flex flex-col items-center justify-center gap-5 rounded-2xl border-2 border-dashed transition-all cursor-pointer min-h-72 ${
        dragging ? "border-primary bg-primary/5" : "border-border bg-muted/20 hover:border-primary/40 hover:bg-muted/40"
      }`}
      onClick={() => inputRef.current?.click()}
    >
      <input ref={inputRef} type="file" accept="image/*" capture={source === "Webcam" ? "environment" : undefined} className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
      <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
        {source === "Upload" ? <Upload size={28} className="text-muted-foreground" /> : <Camera size={28} className="text-muted-foreground" />}
      </div>
      <div className="text-center">
        <p style={{ fontSize: "0.9375rem", fontWeight: 600 }} className="text-foreground">
          {source === "Upload" ? "Unggah foto makanan" : "Ambil foto dari webcam"}
        </p>
        <p style={{ fontSize: "0.8125rem" }} className="text-muted-foreground mt-1">
          Seret & lepas atau klik untuk memilih · JPG, PNG, BMP
        </p>
      </div>
      <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
        <div className="h-px w-16 bg-border" /><span style={{ fontSize: "0.8125rem" }} className="text-muted-foreground">atau</span><div className="h-px w-16 bg-border" />
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); useDemo(); }}
        className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
        style={{ fontSize: "0.875rem" }}
      >
        <ImageIcon size={15} /> Gunakan demo gambar <ChevronRight size={14} />
      </button>
    </div>
  );
}

// ─── Tab: Detection ───────────────────────────────────────────────────────────

const SIZE_BADGE_COLORS: Record<string, string> = {
  XS: "bg-gray-100 text-gray-700 border-gray-300",
  S: "bg-blue-50 text-blue-700 border-blue-200",
  M: "bg-green-50 text-green-700 border-green-200",
  L: "bg-orange-50 text-orange-700 border-orange-200",
  XL: "bg-red-50 text-red-700 border-red-200",
};

function SizeBadge({ label }: { label: string }) {
  const cls = SIZE_BADGE_COLORS[label] ?? SIZE_BADGE_COLORS.M;
  return (
    <span className={`px-1.5 py-0.5 rounded-md border font-semibold ${cls}`} style={{ fontSize: "0.7rem" }}>
      {label}
    </span>
  );
}

function DetectionTab({ imageUrl, onReset, result, loading }: {
  imageUrl: string; onReset: () => void; result: AnalyzeResult | null; loading: boolean;
}) {
  if (!result && loading) return <Spinner label="Mendeteksi makanan…" />;
  if (!result) return <Spinner label="Menyiapkan…" />;

  const dets = result.detections;
  const totals = result.totals;
  const canvasDets = dets.map((d, i) => ({
    name: d.name, conf: d.conf, kcal: d.kcal, xyxy: d.xyxy, color: PALETTE[i % PALETTE.length],
  }));

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2.5 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl">
        <AlertTriangle size={16} className="text-amber-600 shrink-0" />
        <p style={{ fontSize: "0.8125rem" }} className="text-amber-800">
          Porsi diestimasi dari <strong>rasio luas area</strong> makanan terhadap luas gambar — bersifat aproksimasi.
        </p>
      </div>

      {dets.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Utensils size={36} className="mx-auto mb-3 opacity-30" />
          <p>Tidak ada makanan terdeteksi. Turunkan confidence threshold.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            {/* Annotated image */}
            <div className="lg:col-span-3 rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <Zap size={15} className="text-primary" />
                  <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>{dets.length} makanan terdeteksi</span>
                </div>
                <button onClick={onReset} className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors" style={{ fontSize: "0.8125rem" }}>
                  <X size={13} /> Ganti gambar
                </button>
              </div>
              <div className="p-3 bg-muted/20">
                <DetectionCanvas imageUrl={imageUrl} detections={canvasDets} />
              </div>
            </div>

            {/* Metrics */}
            <div className="lg:col-span-2 space-y-4">
              {/* Per-detection cards */}
              <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
                <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground mb-1">Hidangan Terdeteksi</p>
                {dets.map((det, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: PALETTE[i % PALETTE.length] + "20" }}>
                      <Utensils size={18} style={{ color: PALETTE[i % PALETTE.length] }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p style={{ fontSize: "1rem", fontWeight: 700 }} className="text-foreground truncate">{det.name}</p>
                        <SizeBadge label={det.size_label} />
                      </div>
                      <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground">
                        Conf: {(det.conf * 100).toFixed(0)}% · {det.grams}g · {det.kcal} kkal
                      </p>
                    </div>
                    {det.verified && (
                      <span className="ml-auto px-2 py-0.5 bg-green-50 text-green-700 border border-green-200 rounded-md shrink-0" style={{ fontSize: "0.75rem" }}>{sourceShort(det.source)}</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <MetricCard icon={<Flame size={18} className="text-orange-500" />} label="Total Kalori" value={`${Math.round(totals.kcal)}`} sub="kkal" color="bg-orange-50" />
                <MetricCard icon={<Dumbbell size={18} className="text-blue-500" />} label="Protein" value={`${totals.protein_g.toFixed(1)}g`} color="bg-blue-50" />
                <MetricCard icon={<Wheat size={18} className="text-yellow-500" />} label="Karbohidrat" value={`${totals.carbs_g.toFixed(1)}g`} color="bg-yellow-50" />
                <MetricCard icon={<Droplets size={18} className="text-purple-500" />} label="Lemak" value={`${totals.fat_g.toFixed(1)}g`} color="bg-purple-50" />
              </div>

              {/* Macro pie */}
              <div className="rounded-2xl border border-border bg-card p-4">
                <p style={{ fontSize: "0.8125rem", fontWeight: 600 }} className="text-foreground mb-1">Komposisi Makro</p>
                <NutritionPieChart detections={[{
                  name: "Protein", kcal: totals.protein_g * 4, conf: 0, protein_g: totals.protein_g, carbs_g: 0, fat_g: 0, grams: 0,
                }, {
                  name: "Karbo", kcal: totals.carbs_g * 4, conf: 0, protein_g: 0, carbs_g: totals.carbs_g, fat_g: 0, grams: 0,
                }, {
                  name: "Lemak", kcal: totals.fat_g * 9, conf: 0, protein_g: 0, carbs_g: 0, fat_g: totals.fat_g, grams: 0,
                }]} />
                <div className="flex justify-center gap-4 mt-1">
                  {[["Protein", "#f97316"], ["Karbo", "#22c55e"], ["Lemak", "#3b82f6"]].map(([l, c]) => (
                    <div key={l} className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full" style={{ background: c }} />
                      <span style={{ fontSize: "0.7rem" }} className="text-muted-foreground">{l}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Nutrition detail table — per detection row */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="px-4 py-3 border-b border-border">
              <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>Detail Nilai Gizi</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full" style={{ fontSize: "0.8125rem" }}>
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-2.5 text-left font-semibold text-muted-foreground">Hidangan</th>
                    <th className="px-4 py-2.5 text-left font-semibold text-muted-foreground">Porsi</th>
                    <th className="px-4 py-2.5 text-right font-semibold text-muted-foreground">Energi</th>
                    <th className="px-4 py-2.5 text-right font-semibold text-muted-foreground">Protein</th>
                    <th className="px-4 py-2.5 text-right font-semibold text-muted-foreground">Karbo</th>
                    <th className="px-4 py-2.5 text-right font-semibold text-muted-foreground">Lemak</th>
                    <th className="px-4 py-2.5 text-left font-semibold text-muted-foreground">Sumber</th>
                  </tr>
                </thead>
                <tbody>
                  {dets.map((det, i) => (
                    <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PALETTE[i % PALETTE.length] }} />
                          <span className="font-medium text-foreground">{det.name}</span>
                          <SizeBadge label={det.size_label} />
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">{det.grams}g</td>
                      <td className="px-4 py-2.5 text-right text-foreground font-medium">{det.kcal} kkal</td>
                      <td className="px-4 py-2.5 text-right text-foreground">{det.protein_g.toFixed(1)}g</td>
                      <td className="px-4 py-2.5 text-right text-foreground">{det.carbs_g.toFixed(1)}g</td>
                      <td className="px-4 py-2.5 text-right text-foreground">{det.fat_g.toFixed(1)}g</td>
                      <td className="px-4 py-2.5">
                        {det.verified
                          ? <span className="px-1.5 py-0.5 bg-green-50 text-green-700 border border-green-200 rounded-md" style={{ fontSize: "0.7rem" }}>{sourceShort(det.source)}</span>
                          : <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>estimasi</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
                {dets.length > 1 && (
                  <tfoot>
                    <tr className="bg-muted/30 font-semibold">
                      <td className="px-4 py-2.5 text-foreground">Total</td>
                      <td className="px-4 py-2.5" />
                      <td className="px-4 py-2.5 text-right text-foreground">{Math.round(totals.kcal)} kkal</td>
                      <td className="px-4 py-2.5 text-right text-foreground">{totals.protein_g.toFixed(1)}g</td>
                      <td className="px-4 py-2.5 text-right text-foreground">{totals.carbs_g.toFixed(1)}g</td>
                      <td className="px-4 py-2.5 text-right text-foreground">{totals.fat_g.toFixed(1)}g</td>
                      <td className="px-4 py-2.5" />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
            <div className="px-4 py-3 border-t border-border">
              <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground">
                ⚠️ Estimasi kalori bersifat aproksimasi — bukan pengganti konsultasi ahli gizi.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Tab: Filtering ───────────────────────────────────────────────────────────

function FilterTab({ imageUrl, result, loading }: { imageUrl: string; result: AnalyzeResult | null; loading: boolean }) {
  const [kernel, setKernel] = useState("Sharpen");
  const kernels: Record<string, number[][]> = {
    "Blur": [[1,1,1],[1,1,1],[1,1,1]].map(r => r.map(v => v / 9)),
    "Sharpen": [[0,-1,0],[-1,5,-1],[0,-1,0]],
    "Edge Detect": [[0,1,0],[1,-4,1],[0,1,0]],
    "Emboss": [[-2,-1,0],[-1,1,1],[0,1,2]],
  };
  if (!result) return loading ? <Spinner /> : null;
  const img = result.images;
  return (
    <div className="space-y-5">
      <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl">
        <p style={{ fontSize: "0.8125rem" }} className="text-amber-900"><strong>Materi:</strong> Konvolusi, Noise Reduction, Smoothing/Sharpening, Edge Detection</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="px-4 py-3 border-b border-border"><p style={{ fontSize: "0.875rem", fontWeight: 600 }}>Gambar Asli</p></div>
          <img src={imageUrl} alt="Original" className="w-full object-contain" style={{ maxHeight: 280 }} />
        </div>
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>Setelah Preprocessing</p>
            <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground">Dipakai untuk deteksi YOLOv8</p>
          </div>
          <img src={img.preprocessed} alt="Processed" className="w-full object-contain" style={{ maxHeight: 280 }} />
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>Konvolusi Manual (cv2.filter2D) — Pilih kernel:</p>
        <div className="flex flex-wrap gap-2">
          {Object.keys(kernels).map((k) => (
            <button key={k} onClick={() => setKernel(k)}
              className={`px-3 py-1.5 rounded-lg border transition-all ${kernel === k ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40"}`}
              style={{ fontSize: "0.8125rem" }}>{k}</button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground mb-1.5">Kernel 3×3</p>
            <pre className="bg-muted p-3 rounded-xl overflow-x-auto" style={{ fontSize: "0.8125rem", fontFamily: "monospace" }}>
              {kernels[kernel].map(r => r.map(v => v.toFixed(2).padStart(6)).join(" ")).join("\n")}
            </pre>
          </div>
          <div>
            <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground mb-1.5">Hasil: {kernel}</p>
            <img src={img.kernels[kernel]} alt={kernel} className="w-full rounded-xl object-contain" style={{ maxHeight: 340 }} />
          </div>
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>Deteksi Tepi</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground mb-1.5">Sobel (magnitudo gradien)</p>
            <img src={img.sobel} alt="Sobel" className="w-full rounded-xl object-contain" style={{ maxHeight: 340 }} />
          </div>
          <div>
            <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground mb-1.5">Canny (100–200)</p>
            <img src={img.canny} alt="Canny" className="w-full rounded-xl object-contain" style={{ maxHeight: 340 }} />
          </div>
        </div>
      </div>
      {img.segmentation && (
        <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
          <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>Segmentasi Area Makanan (Otsu + morfologi)</p>
          <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground">Area makanan ditandai <span className="text-red-500 font-semibold">merah</span> — luas pikselnya dipakai untuk estimasi porsi.</p>
          <img src={img.segmentation} alt="Segmentasi" className="w-full rounded-xl object-contain" style={{ maxHeight: 360 }} />
        </div>
      )}
    </div>
  );
}

// ─── Tab: Features & NMS ─────────────────────────────────────────────────────

function FeaturesTab({ result, loading }: { result: AnalyzeResult | null; loading: boolean }) {
  if (!result) return loading ? <Spinner /> : null;
  const img = result.images;
  const c = result.counts;
  const feats = [
    { label: "Harris Corners", n: `~${c.harris} px`, src: img.harris },
    { label: "Shi-Tomasi", n: `${c.shi_tomasi} sudut`, src: img.shi_tomasi },
    { label: "ORB Keypoints", n: `${c.orb}`, src: img.orb },
  ];
  return (
    <div className="space-y-5">
      <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
        <p style={{ fontSize: "0.8125rem" }} className="text-blue-900"><strong>Materi:</strong> Harris, Shi-Tomasi, ORB, Invariance, Non-Maximum Suppression</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {feats.map((f) => (
          <div key={f.label} className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>{f.label}</p>
              <span className="px-2 py-0.5 bg-muted rounded text-muted-foreground" style={{ fontSize: "0.75rem" }}>{f.n}</span>
            </div>
            <img src={f.src} alt={f.label} className="w-full object-contain" style={{ maxHeight: 340 }} />
          </div>
        ))}
      </div>
      {img.orb_match && (
        <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>Invariance — ORB matching (asli ↔ rotasi + skala)</p>
            <span className="px-2 py-0.5 bg-muted rounded text-muted-foreground" style={{ fontSize: "0.75rem" }}>{c.orb_match} match</span>
          </div>
          <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground">Deskriptor ORB tetap mencocokkan titik yang sama meski gambar dirotasi & diperkecil — bukti <strong>robust terhadap rotasi & skala</strong>.</p>
          <img src={img.orb_match} alt="ORB invariance matching" className="w-full rounded-xl object-contain" style={{ maxHeight: 340 }} />
        </div>
      )}
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>Non-Maximum Suppression (from-scratch)</p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground mb-1.5">Sebelum NMS: {c.nms_before} kandidat</p>
            <img src={img.nms_before} alt="Before NMS" className="w-full rounded-xl object-contain" style={{ maxHeight: 340 }} />
          </div>
          <div>
            <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground mb-1.5">Sesudah NMS: {c.nms_after} kotak ({c.nms_before - c.nms_after} dibuang)</p>
            <img src={img.nms_after} alt="After NMS" className="w-full rounded-xl object-contain" style={{ maxHeight: 340 }} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Tab: Portion ─────────────────────────────────────────────────────────────

function PortionTab({ result, loading }: { result: AnalyzeResult | null; loading: boolean }) {
  if (!result) return loading ? <Spinner /> : null;
  const dets = result.detections;
  const img = result.images;

  return (
    <div className="space-y-5">
      <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
        <p style={{ fontSize: "0.8125rem" }} className="text-blue-900">
          <strong>Materi:</strong> Segmentasi (Otsu + Morfologi) → area ratio → size label → multiplier porsi.
        </p>
      </div>
      <div className="flex items-start gap-2.5 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl">
        <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
        <p style={{ fontSize: "0.8125rem" }} className="text-amber-800">
          Porsi diestimasi dari <strong>area ratio</strong> (luas segmentasi makanan ÷ luas gambar). Rasio ini
          menentukan <strong>size label</strong> (XS–XL), yang mengalikan porsi standar via <code>multiplier</code>.
        </p>
      </div>

      {dets.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Ruler size={36} className="mx-auto mb-3 opacity-30" />
          <p>Tidak ada makanan terdeteksi — tidak ada area yang bisa dihitung.</p>
        </div>
      ) : (
        <>
          {/* Area & porsi table */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="px-4 py-3 border-b border-border">
              <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>Area & Estimasi Porsi — {dets.length} item</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full" style={{ fontSize: "0.8125rem" }}>
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-2.5 text-left font-semibold text-muted-foreground">Hidangan</th>
                    <th className="px-4 py-2.5 text-right font-semibold text-muted-foreground">Area (px)</th>
                    <th className="px-4 py-2.5 text-right font-semibold text-muted-foreground">Area Ratio</th>
                    <th className="px-4 py-2.5 text-center font-semibold text-muted-foreground">Ukuran</th>
                    <th className="px-4 py-2.5 text-right font-semibold text-muted-foreground">Multiplier</th>
                    <th className="px-4 py-2.5 text-right font-semibold text-muted-foreground">Gram</th>
                    <th className="px-4 py-2.5 text-right font-semibold text-muted-foreground">Kalori</th>
                  </tr>
                </thead>
                <tbody>
                  {dets.map((det, i) => (
                    <tr key={i} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PALETTE[i % PALETTE.length] }} />
                          <span className="font-medium text-foreground">{det.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right text-foreground">{det.area_px.toLocaleString()}</td>
                      <td className="px-4 py-2.5 text-right text-foreground">{(det.area_ratio * 100).toFixed(1)}%</td>
                      <td className="px-4 py-2.5 text-center"><SizeBadge label={det.size_label} /></td>
                      <td className="px-4 py-2.5 text-right text-foreground">×{det.multiplier.toFixed(2)}</td>
                      <td className="px-4 py-2.5 text-right text-foreground font-medium">{det.grams}g</td>
                      <td className="px-4 py-2.5 text-right text-foreground font-medium">{det.kcal} kkal</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Segmentation overlay */}
          {img.segmentation && (
            <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
              <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>Visualisasi Area Makanan (Segmentasi Otsu)</p>
              <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground">
                Area <span className="text-red-500 font-semibold">merah</span> = piksel makanan hasil segmentasi
                di dalam bounding box; rasionya terhadap <strong>luas gambar</strong> menentukan size label & multiplier.
              </p>
              <img src={img.segmentation} alt="Segmentasi area makanan" className="w-full rounded-xl object-contain" style={{ maxHeight: 400 }} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState<"landing" | "app">("landing");
  const [conf, setConf] = useState(0.25);
  const [iou, setIou] = useState(0.45);
  const [denoise, setDenoise] = useState("none");
  const [denoiseK, setDenoiseK] = useState(5);
  const [doSharpen, setDoSharpen] = useState(false);
  const [sharpenAmt, setSharpenAmt] = useState(1.0);
  const [source, setSource] = useState<"Upload" | "Webcam">("Upload");
  const [webcamMode, setWebcamMode] = useState<"photo" | "track">("photo");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("detection");

  // Panggil backend saat file di-set atau parameter berubah (debounce + abort).
  useEffect(() => {
    if (!file) { setResult(null); return; }
    const ctrl = new AbortController();
    setLoading(true);
    setError(null);
    const t = setTimeout(() => {
      analyzeImage(file, { conf, iou, denoise, denoiseK, doSharpen, sharpenAmt }, ctrl.signal)
        .then(setResult)
        .catch((e) => { if (e.name !== "AbortError") setError(e.message ?? "Gagal menganalisis"); })
        .finally(() => setLoading(false));
    }, 400);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [file, conf, iou, denoise, denoiseK, doSharpen, sharpenAmt]);

  const handleReset = () => { setImageUrl(null); setFile(null); setResult(null); setError(null); setActiveTab("detection"); };

  if (page === "landing") {
    return (
      <AnimatePresence>
        <motion.div key="landing" exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
          <LandingPage onStart={() => setPage("app")} />
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <motion.div
      key="app"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex min-h-screen bg-background"
    >
      <Sidebar
        conf={conf} setConf={setConf} iou={iou} setIou={setIou}
        denoise={denoise} setDenoise={setDenoise} denoiseK={denoiseK} setDenoiseK={setDenoiseK}
        doSharpen={doSharpen} setDoSharpen={setDoSharpen} sharpenAmt={sharpenAmt} setSharpenAmt={setSharpenAmt}
        source={source} setSource={setSource}
      />

      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="border-b border-border bg-card px-8 py-4 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setPage("landing")} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors" style={{ fontSize: "0.8125rem" }}>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                <span style={{ fontSize: "0.9rem" }}>🍱</span>
              </div>
              <span style={{ fontWeight: 700, fontSize: "0.9375rem" }} className="text-foreground">NutriScan</span>
            </button>
            <span className="text-border">·</span>
            <p style={{ fontSize: "0.75rem" }} className="text-muted-foreground hidden sm:block">
              YOLOv8 · UEC-Food Dataset · Classical CV
            </p>
            <div className="ml-auto flex items-center gap-2">
              {loading && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-full">
                  <Loader2 size={12} className="text-blue-600 animate-spin" />
                  <span style={{ fontSize: "0.75rem" }} className="text-blue-700">Menganalisis…</span>
                </div>
              )}
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 border border-green-200 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span style={{ fontSize: "0.75rem" }} className="text-green-700">Model ready</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-muted border border-border rounded-full">
                <Ruler size={12} className="text-muted-foreground" />
                <span style={{ fontSize: "0.75rem" }} className="text-muted-foreground">conf {conf.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 p-8 space-y-6">
          {error && (
            <div className="flex items-center gap-2.5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
              <AlertTriangle size={16} className="text-red-600 shrink-0" />
              <p style={{ fontSize: "0.8125rem" }} className="text-red-800">{error} — pastikan backend berjalan di <code>:8000</code>.</p>
            </div>
          )}
          <AnimatePresence mode="wait">
            {!imageUrl ? (
              <motion.div key="upload" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
                {source === "Webcam" ? (
                  <div className="space-y-4">
                    {/* Sub-mode webcam: foto biasa (pipeline makanan) atau tracking buah (fitur baru) */}
                    <div className="flex gap-1 p-1 bg-muted/40 rounded-xl border border-border w-fit">
                      {([["photo", "Foto dari webcam"], ["track", "Tracking Objek (Live)"]] as const).map(([m, label]) => (
                        <button key={m} onClick={() => setWebcamMode(m)}
                          className={`px-4 py-2 rounded-lg transition-all ${webcamMode === m ? "bg-card shadow-sm text-foreground border border-border" : "text-muted-foreground hover:text-foreground"}`}
                          style={{ fontSize: "0.8125rem", fontWeight: webcamMode === m ? 600 : 400 }}>
                          {label}
                        </button>
                      ))}
                    </div>
                    {webcamMode === "track"
                      ? <FruitTracker />
                      : <UploadZone onImageLoad={(url, f) => { setImageUrl(url); setFile(f); }} source={source} />}
                  </div>
                ) : (
                  <UploadZone onImageLoad={(url, f) => { setImageUrl(url); setFile(f); }} source={source} />
                )}
              </motion.div>
            ) : (
              <motion.div key="results" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                {/* Tabs */}
                <div className="flex gap-1 p-1 bg-muted/40 rounded-xl border border-border w-fit flex-wrap">
                  {TABS.map((tab) => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${activeTab === tab.id ? "bg-card shadow-sm text-foreground border border-border" : "text-muted-foreground hover:text-foreground"}`}
                      style={{ fontSize: "0.8125rem", fontWeight: activeTab === tab.id ? 600 : 400 }}>
                      {tab.icon}{tab.label}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div key={activeTab} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.15 }}>
                    {activeTab === "detection" && <DetectionTab imageUrl={imageUrl} onReset={handleReset} result={result} loading={loading} />}
                    {activeTab === "filter" && <FilterTab imageUrl={imageUrl} result={result} loading={loading} />}
                    {activeTab === "features" && <FeaturesTab result={result} loading={loading} />}
                    {activeTab === "portion" && <PortionTab result={result} loading={loading} />}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </motion.div>
  );
}
