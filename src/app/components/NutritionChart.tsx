import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from "recharts";

interface Detection {
  name: string;
  conf: number;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  grams: number;
}

const COLORS = ["#f97316", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#14b8a6"];

export function NutritionPieChart({ detections }: { detections: Detection[] }) {
  const data = detections.map((d) => ({ name: d.name, value: Math.round(d.kcal) }));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(v: number) => [`${v} kkal`, "Kalori"]}
          contentStyle={{ borderRadius: 10, border: "1px solid #e5e7eb", fontSize: 12 }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function MacroBarChart({ detections }: { detections: Detection[] }) {
  const data = detections.map((d) => ({
    name: d.name.length > 10 ? d.name.slice(0, 10) + "…" : d.name,
    Protein: +d.protein_g.toFixed(1),
    Karbo: +d.carbs_g.toFixed(1),
    Lemak: +d.fat_g.toFixed(1),
  }));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} barSize={12}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} unit="g" />
        <Tooltip
          contentStyle={{ borderRadius: 10, border: "1px solid #e5e7eb", fontSize: 12 }}
          formatter={(v: number, name: string) => [`${v}g`, name]}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="Protein" fill="#3b82f6" radius={[3, 3, 0, 0]} />
        <Bar dataKey="Karbo" fill="#f97316" radius={[3, 3, 0, 0]} />
        <Bar dataKey="Lemak" fill="#a855f7" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
