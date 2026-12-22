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
  categories: { _id: string; weight: number }[];
  recycling: { collected: number; recycled: number }[];
  revenue: { _id: string; amount: number }[];
  recent: { _id: string; requestNumber: string; customerName: string; status: string; estimatedFee: number; finalFee?: number }[];
};

const colors = ["#0f766e", "#f59e0b", "#2563eb", "#db2777", "#65a30d", "#7c3aed", "#dc2626", "#0891b2", "#64748b"];
const card = "rounded-2xl bg-white p-5 shadow-sm";

function Chart({ title, empty, children }: { title: string; empty: boolean; children: React.ReactElement }) {
  return (
    <section className={card}>
      <h2 className="mb-3 font-semibold">{title}</h2>
      {empty ? <p className="text-sm text-slate-500">No data yet.</p> : (
        <ResponsiveContainer width="100%" height={240}>{children}</ResponsiveContainer>
      )}
    </section>
  );
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchWithAuth("/stats/admin")
      .then(({ data }) => setStats(data))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-red-700">{error}</p>;
  if (!stats) return <p>Loading dashboard...</p>;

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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Operations overview</h1>
        <p className="text-sm text-slate-500">Live figures from your collection records</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className={`${card} border-l-4 border-teal-700`}>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Chart title="Monthly requests" empty={!total}>{bars(stats.monthly, "count", "Requests", "#0f766e")}</Chart>
        <Chart title="Monthly revenue (৳)" empty={!revenue}>{bars(stats.revenue, "amount", "Revenue", "#f59e0b")}</Chart>
        <Chart title="Collected by category (kg)" empty={!collected}>{pie(stats.categories, "weight", "_id")}</Chart>
        <Chart title="Recycled vs non-recyclable" empty={!processed.collected}>{pie(split, "value", "name")}</Chart>
        <Chart title="Request status" empty={!total}>{pie(stats.statuses, "count", "_id")}</Chart>

        <section className={card}>
          <div className="mb-3 flex justify-between">
            <h2 className="font-semibold">Recent requests</h2>
            <Link href="/dashboard/admin/requests" className="text-sm font-semibold text-teal-700">View all</Link>
          </div>
          {stats.recent.map((r) => (
            <div key={r._id} className="flex justify-between gap-3 border-t py-2 text-sm">
              <div>
                <p className="font-medium">{r.requestNumber}</p>
                <p className="text-slate-500">{r.customerName}</p>
              </div>
              <div className="text-right">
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
