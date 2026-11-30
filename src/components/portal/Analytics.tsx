import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { QUARTILES, STATUS_LABEL, TYPE_LABEL, PUB_TYPES, type PubStatus } from "@/lib/constants";
import type { PubRow } from "@/lib/data";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <h3 className="mb-3 text-base font-semibold">{title}</h3>
      <div className="h-64">{children}</div>
    </div>
  );
}

export function Analytics({ rows, byInstitute = false, byFaculty = false }: { rows: PubRow[]; byInstitute?: boolean; byFaculty?: boolean }) {
  const approved = rows.filter((r) => r.status === "approved");
  const typeData = PUB_TYPES.map((t) => ({ name: TYPE_LABEL[t], value: approved.filter((r) => r.pub_type === t).length }));
  const yearMap = new Map<string, number>();
  approved.forEach((r) => { const y = r.academic_years?.label ?? "Unassigned"; yearMap.set(y, (yearMap.get(y) ?? 0) + 1); });
  const yearData = [...yearMap].sort(([a], [b]) => a.localeCompare(b)).map(([name, value]) => ({ name, value }));
  const idxMap = new Map<string, number>();
  approved.forEach((r) => r.indexing.forEach((i) => idxMap.set(i, (idxMap.get(i) ?? 0) + 1)));
  const idxData = [...idxMap].map(([name, value]) => ({ name, value }));
  const qData = QUARTILES.map((q) => ({ name: q, value: approved.filter((r) => r.quartile === q).length }));
  const statusMap = new Map<PubStatus, number>();
  rows.forEach((r) => statusMap.set(r.status, (statusMap.get(r.status) ?? 0) + 1));
  const statusData = [...statusMap].map(([s, value]) => ({ name: STATUS_LABEL[s], value }));
  const group = (key: (r: PubRow) => string) => {
    const m = new Map<string, number>();
    approved.forEach((r) => m.set(key(r), (m.get(key(r)) ?? 0) + 1));
    return [...m].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 12);
  };

  const bar = (data: { name: string; value: number }[], color = COLORS[0]) => (
    <ResponsiveContainer>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
        <Tooltip />
        <Bar dataKey="value" name="Publications" fill={color} radius={[4, 4, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
  const pie = (data: { name: string; value: number }[]) => (
    <ResponsiveContainer>
      <PieChart>
        <Pie data={data.filter((d) => d.value > 0)} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2} isAnimationActive={false}>
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 11 }} />
      </PieChart>
    </ResponsiveContainer>
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title="Approved publications by type">{pie(typeData)}</Card>
      <Card title="Growth by academic year">{bar(yearData)}</Card>
      {byInstitute && <Card title="Institute-wise approved publications">{bar(group((r) => r.institutes?.code ?? "—"), COLORS[1])}</Card>}
      {byFaculty && <Card title="Faculty-wise approved publications">{bar(group((r) => r.profiles?.full_name ?? "—"), COLORS[1])}</Card>}
      <Card title="Indexing distribution">{idxData.length ? bar(idxData, COLORS[3]) : <p className="text-sm text-muted-foreground">No indexed records yet.</p>}</Card>
      <Card title="Journal quartiles">{bar(qData, COLORS[2])}</Card>
      <Card title="Submissions by status">{pie(statusData)}</Card>
    </div>
  );
}
