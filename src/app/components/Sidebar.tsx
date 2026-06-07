import { useState } from "react";
import {
  Settings,
  ChevronDown,
  ChevronUp,
  Upload,
  Camera,
} from "lucide-react";

interface SidebarProps {
  conf: number;
  setConf: (v: number) => void;
  iou: number;
  setIou: (v: number) => void;
  denoise: string;
  setDenoise: (v: string) => void;
  denoiseK: number;
  setDenoiseK: (v: number) => void;
  doSharpen: boolean;
  setDoSharpen: (v: boolean) => void;
  sharpenAmt: number;
  setSharpenAmt: (v: number) => void;
  source: "Upload" | "Webcam";
  setSource: (v: "Upload" | "Webcam") => void;
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 bg-muted/40 hover:bg-muted/70 transition-colors"
      >
        <span style={{ fontSize: "0.8125rem", fontWeight: 600, letterSpacing: "0.03em" }} className="text-foreground/70 uppercase tracking-wide">
          {title}
        </span>
        {open ? (
          <ChevronUp size={14} className="text-muted-foreground" />
        ) : (
          <ChevronDown size={14} className="text-muted-foreground" />
        )}
      </button>
      {open && <div className="px-4 py-3 space-y-3">{children}</div>}
    </div>
  );
}

function SliderField({
  label,
  value,
  min,
  max,
  step,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className={`space-y-1.5 ${disabled ? "opacity-40 pointer-events-none" : ""}`}>
      <div className="flex items-center justify-between">
        <span style={{ fontSize: "0.8125rem" }} className="text-foreground/80">{label}</span>
        <span
          style={{ fontSize: "0.75rem" }}
          className="font-mono bg-muted px-1.5 py-0.5 rounded text-foreground/70"
        >
          {value.toFixed(2)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-primary"
      />
    </div>
  );
}

export function Sidebar({
  conf, setConf,
  iou, setIou,
  denoise, setDenoise,
  denoiseK, setDenoiseK,
  doSharpen, setDoSharpen,
  sharpenAmt, setSharpenAmt,
  source, setSource,
}: SidebarProps) {
  return (
    <aside className="w-72 shrink-0 h-screen sticky top-0 overflow-y-auto border-r border-border bg-card flex flex-col">
      <div className="px-5 py-5 border-b border-border flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
          <Settings size={15} className="text-primary-foreground" />
        </div>
        <div>
          <div style={{ fontSize: "0.875rem", fontWeight: 600 }} className="text-foreground">Pengaturan</div>
          <div style={{ fontSize: "0.7rem" }} className="text-muted-foreground">Konfigurasi model & input</div>
        </div>
      </div>

      <div className="p-4 space-y-3 flex-1">
        {/* Source */}
        <Section title="Sumber Gambar">
          <div className="flex gap-2">
            {(["Upload", "Webcam"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSource(s)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border transition-all ${
                  source === s
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-muted-foreground hover:border-primary/50"
                }`}
                style={{ fontSize: "0.8125rem" }}
              >
                {s === "Upload" ? <Upload size={13} /> : <Camera size={13} />}
                {s}
              </button>
            ))}
          </div>
        </Section>

        {/* Model */}
        <Section title="Model (YOLOv8)">
          <SliderField label="Confidence threshold" value={conf} min={0.05} max={0.95} step={0.05} onChange={setConf} />
          <SliderField label="IoU (NMS internal)" value={iou} min={0.1} max={0.95} step={0.05} onChange={setIou} />
        </Section>

        {/* Preprocessing */}
        <Section title="Preprocessing">
          <div className="space-y-1.5">
            <label style={{ fontSize: "0.8125rem" }} className="text-foreground/80">Noise reduction</label>
            <select
              value={denoise}
              onChange={(e) => setDenoise(e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2 bg-background text-foreground appearance-none cursor-pointer"
              style={{ fontSize: "0.8125rem" }}
            >
              <option value="none">None</option>
              <option value="gaussian">Gaussian</option>
              <option value="median">Median</option>
            </select>
          </div>
          <SliderField label="Kernel size denoise" value={denoiseK} min={3} max={15} step={2} onChange={setDenoiseK} disabled={denoise === "none"} />
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="sharpen"
              checked={doSharpen}
              onChange={(e) => setDoSharpen(e.target.checked)}
              className="w-4 h-4 rounded accent-primary"
            />
            <label htmlFor="sharpen" style={{ fontSize: "0.8125rem" }} className="text-foreground/80 cursor-pointer">Unsharp sharpening</label>
          </div>
          <SliderField label="Sharpen amount" value={sharpenAmt} min={0.2} max={3.0} step={0.1} onChange={setSharpenAmt} disabled={!doSharpen} />
        </Section>

      </div>

      <div className="px-4 py-3 border-t border-border">
        <p style={{ fontSize: "0.7rem" }} className="text-muted-foreground text-center leading-relaxed">
          YOLOv8 · UEC-Food-256 · Classical CV
        </p>
      </div>
    </aside>
  );
}
