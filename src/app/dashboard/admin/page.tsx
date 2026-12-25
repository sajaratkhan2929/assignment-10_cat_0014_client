"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bar, BarChart, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchWithAuth } from "@/services/api";

type Stats = {
  customers: number;
  operators: number;
  statuses: { _id: string; count: number }[];
  monthly: { _id: string; count: number }[];
  monthlyCollected: { _id: string; weight: number }[];
  categories: { _id: string; weight: number }[];
  recycling: { collected: number; recycled: number }[];
  areas: { _id: string; requests: number; completed: number; collectedWeight: number }[];
  centers: { _id: string; requests: number; categoriesProcessed: number; collectedWeight: number; recycledWeight: number; nonRecyclableWeight: number }[];
  revenue: { _id: string; amount: number }[];
  recent: { _id: string; requestNumber: string; customerName: string; status: string; estimatedFee: number; finalFee?: number }[];
};

const colors = ["#485B38", "#87966A", "#B7C3A0", "#D6B98C", "#6F7F55", "#A89070", "#5F6B52", "#C9A66B", "#89877D"];
const card = "rounded-2xl bg-white p-5 shadow-sm";

function Chart({ title, empty, children }: { title: string; empty: boolean; children: React.ReactElement }) {
  return (
    <section className={`${card} min-w-0 overflow-hidden`}>
      <h2 className="mb-3 break-words font-semibold">{title}</h2>
      {empty ? <p className="text-sm text-slate-500">No data yet.</p> : (
        <div className="h-[240px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>{children}</ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError("");
    fetchWithAuth("/stats/admin")
      .then(({ data }) => setStats(data))
      .catch((e) => setError(e instanceof Error ? e.message : "Unable to load dashboard data."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  if (loading && !stats) return <div className="rounded-2xl border bg-white p-6 text-sm text-slate-600" role="status">Loading admin dashboard...</div>;
  if (error && !stats) return <div className="space-y-3 rounded-2xl border bg-white p-6"><p className="text-sm text-red-700" role="alert">{error}</p><button type="button" onClick={load} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white">Try again</button></div>;
  if (!stats) return null;

  const count = (status: string) => stats.statuses.find((s) => s._id === status)?.count ?? 0;
  const total = stats.statuses.reduce((n, s) => n + s.count, 0);
  const collected = stats.categories.reduce((n, c) => n + c.weight, 0);
  const revenue = stats.revenue.reduce((n, r) => n + r.amount, 0);
  const processed = stats.recycling[0] ?? { collected: 0, recycled: 0 };
  const split = [
    { name: "Recycled", value: processed.recycled },
    { name: "Non-recyclable", value: Math.max(processed.collected - processed.recycled, 0) },
  ];
  const cards = [
    ["Customers", stats.customers],
    ["Operators", stats.operators],
    ["Total requests", total],
    ["Pending requests", count("REQUESTED")],
    ["Scheduled pickups", count("SCHEDULED")],
    ["Completed", count("COMPLETED")],
    ["Waste collected", `${collected.toFixed(1)} kg`],
    ["Total recycled", `${processed.recycled.toFixed(1)} kg`],
    ["Total revenue", `৳${revenue.toFixed(2)}`],
  ];

  const pie = (data: object[], value: string, name: string) => (
    <PieChart>
      <Pie data={data} dataKey={value} nameKey={name} innerRadius={50} outerRadius={80}>
        {data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  );
  const bars = (data: object[], key: string, label: string, color: string) => (
    <BarChart data={data}>
      <XAxis dataKey="_id" />
      <YAxis allowDecimals={false} />
      <Tooltip />
      <Bar dataKey={key} name={label} fill={color} radius={[6, 6, 0, 0]} maxBarSize={48} />
    </BarChart>
  );

  return (
    <div className="min-w-0 space-y-6">
      <div className="min-w-0">
        <h1 className="break-words text-2xl font-bold">Operations overview</h1>
        <p className="text-sm text-slate-500">Live figures from your collection records</p>
      </div>

      <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className={`${card} min-w-0 border-l-4 border-teal-700`}>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="break-words text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <Chart title="Monthly requests" empty={!total}>{bars(stats.monthly, "count", "Requests", "#485B38")}</Chart>
        <Chart title="Monthly collected waste (kg)" empty={!stats.monthlyCollected?.some((month) => month.weight > 0)}>
          {bars(stats.monthlyCollected ?? [], "weight", "Collected (kg)", "#6F7F55")}
        </Chart>
        <Chart title="Monthly revenue (৳)" empty={!revenue}>{bars(stats.revenue, "amount", "Revenue", "#D6B98C")}</Chart>
        <Chart title="Collected by category (kg)" empty={!collected}>{pie(stats.categories, "weight", "_id")}</Chart>
        <Chart title="Recycled vs non-recyclable" empty={!processed.collected}>{pie(split, "value", "name")}</Chart>
        <Chart title="Request status" empty={!total}>{pie(stats.statuses, "count", "_id")}</Chart>
        <Chart title="Collection by service area (kg)" empty={!stats.areas?.length}>
          {bars(stats.areas ?? [], "collectedWeight", "Collected (kg)", "#6F7F55")}
        </Chart>
        <Chart title="Requests by service area" empty={!stats.areas?.length}>
          {bars(stats.areas ?? [], "requests", "Requests", "#87966A")}
        </Chart>

        <section className={`${card} min-w-0 overflow-hidden`}>
          <h2 className="mb-3 break-words font-semibold">Recycling center performance</h2>
          {!stats.centers?.length ? (
            <p className="text-sm text-slate-500">No recycling records yet.</p>
          ) : (
            <div className="w-full min-w-0 overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="border-b text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">Center</th>
                    <th className="py-2 pr-3">Requests</th>
                    <th className="py-2 pr-3">Items processed</th>
                    <th className="py-2 pr-3">Collected</th>
                    <th className="py-2 pr-3">Recycled</th>
                    <th className="py-2">Non-recyclable</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.centers.map((center) => (
                    <tr key={center._id} className="border-b last:border-0">
                      <td className="break-words py-3 pr-3 font-medium">{center._id}</td>
                      <td className="py-3 pr-3">{center.requests}</td>
                      <td className="py-3 pr-3">{center.categoriesProcessed}</td>
                      <td className="py-3 pr-3">{center.collectedWeight.toFixed(1)} kg</td>
                      <td className="py-3 pr-3 text-emerald-700">{center.recycledWeight.toFixed(1)} kg</td>
                      <td className="py-3">{center.nonRecyclableWeight.toFixed(1)} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={`${card} min-w-0 overflow-hidden`}>
          <div className="mb-3 flex min-w-0 flex-wrap justify-between gap-2">
            <h2 className="break-words font-semibold">Recent requests</h2>
            <Link href="/admin/requests" className="shrink-0 text-sm font-semibold text-teal-700">View all</Link>
          </div>
          {stats.recent.map((r) => (
            <div key={r._id} className="flex min-w-0 flex-wrap items-start justify-between gap-2 border-t py-2 text-sm">
              <div className="min-w-0 flex-1">
                <p className="break-all font-medium">{r.requestNumber}</p>
                <p className="break-words text-slate-500">{r.customerName}</p>
              </div>
              <div className="shrink-0 text-right">
                <p>{r.status}</p>
                <p className="text-slate-500">৳{r.finalFee ?? r.estimatedFee}</p>
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
