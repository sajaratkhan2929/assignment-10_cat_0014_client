"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bar, BarChart, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchWithAuth } from "@/services/api";

type Job = {
  _id: string;
  requestNumber: string;
  customerName: string;
  pickupAddress: string;
  preferredDate: string;
  confirmedDate?: string;
  confirmedTimeSlot?: string;
  timeSlot: string;
  status: string;
  items: { categoryName: string; actualWeight?: number }[];
};

const colors = ["#485B38", "#87966A", "#B7C3A0", "#D6B98C", "#6F7F55", "#A89070", "#5F6B52", "#C9A66B", "#89877D"];
const card = "rounded-2xl bg-white p-5 shadow-sm";

export default function OperatorOverviewPage() {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [error, setError] = useState("");
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError("");
    Promise.all([fetchWithAuth("/requests/assigned"), fetchWithAuth("/stats/operator")])
      .then(([requests, summary]) => { setJobs(requests.data); setStats(summary.data); })
      .catch((e) => setError(e instanceof Error ? e.message : "Unable to load dashboard data."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  if (loading && (!jobs || !stats)) return <div className="rounded-2xl border bg-white p-6 text-sm text-slate-600" role="status">Loading operator dashboard...</div>;
  if (error && (!jobs || !stats)) return <div className="space-y-3 rounded-2xl border bg-white p-6"><p className="text-sm text-red-700" role="alert">{error}</p><button type="button" onClick={load} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white">Try again</button></div>;
  if (!jobs || !stats) return null;

  const categories: { name: string; weight: number }[] = (stats.categories ?? []).map((item: { _id: string; weight: number }) => ({
    name: item._id,
    weight: item.weight,
  }));
  const totalWeight = Number(stats.totalCollectedWeight ?? 0);

  const statuses = [
    { name: "New", count: Number(stats.newAssigned ?? 0) },
    { name: "Scheduled", count: Number(stats.scheduled ?? 0) },
    { name: "Collected", count: Number(stats.collected ?? 0) },
    { name: "Completed", count: Number(stats.completed ?? 0) },
  ];
  const cards = [
    ["Total assigned", Number(stats.totalAssigned ?? jobs.length)],
    ["New assigned", Number(stats.newAssigned ?? 0)],
    ["Scheduled pickups", Number(stats.scheduled ?? 0)],
    ["Collected", Number(stats.collected ?? 0)],
    ["Completed", Number(stats.completed ?? 0)],
    ["Waste collected", `${totalWeight.toFixed(1)} kg`],
  ];
  const day = (j: Job) => (j.confirmedDate || j.preferredDate).slice(0, 10);
  const upcoming = jobs
    .filter((j) => ["APPROVED", "SCHEDULED"].includes(j.status))
    .sort((a, b) => day(a).localeCompare(day(b)));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Field work</h1>
        <p className="text-sm text-slate-500">Your assigned pickups and collections</p>
      </div>

      <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className={`${card} min-w-0 border-l-4 border-teal-700 p-4 sm:p-5`}>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="break-words text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <section className={`${card} min-w-0 overflow-hidden p-4 sm:p-5`}>
          <h2 className="mb-3 font-semibold">Collection progress</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={statuses}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" name="Requests" fill="#485B38" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className={card}>
          <h2 className="mb-3 font-semibold">Collected by category (kg)</h2>
          {categories.length === 0 ? <p className="text-sm text-slate-500">No data yet.</p> : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={categories} dataKey="weight" nameKey="name" innerRadius={50} outerRadius={80}>
                  {categories.map((c, i) => <Cell key={c.name} fill={colors[i % colors.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </section>
      </div>

      <section className={card}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Upcoming pickups</h2>
          <Link href="/operator/requests" className="text-sm font-semibold text-teal-700">Manage</Link>
        </div>
        {upcoming.length === 0 && <p className="text-sm text-slate-500">No upcoming pickups.</p>}
        {upcoming.map((j) => (
          <div key={j._id} className="flex min-w-0 flex-col justify-between gap-2 border-t py-3 text-sm sm:flex-row sm:flex-wrap sm:gap-3">
            <div>
              <p className="font-medium">{j.requestNumber} · {j.customerName}</p>
              <p className="text-slate-500">{j.pickupAddress}</p>
            </div>
            <div className="min-w-0 text-left sm:text-right">
              <p>{day(j)}, {j.confirmedTimeSlot || j.timeSlot}</p>
              <p className="text-slate-500">{j.status}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
