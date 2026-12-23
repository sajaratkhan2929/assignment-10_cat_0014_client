"use client";

import { statusClass } from "@/components/status";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchWithAuth } from "@/services/api";

export default function DashboardPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const { data: session } = useSession();

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const data = await fetchWithAuth("/requests/me");
        setRequests(data.data || []);
        setState("ready");
      } catch (error) {
        setState("error");
        console.error("Failed to fetch my requests:", error);
      }
    };
    fetchRequests();
  }, []);

  const pay = async (id: string) => {
    try {
      const result = await fetchWithAuth(`/payments/checkout/${id}`, { method: "POST" });
      window.location.href = result.url;
    } catch (error) {
      alert(error instanceof Error ? error.message : "Could not start the payment");
    }
  };

  const weight = (i: any) => Number(i.actualWeight ?? 0);
  const months: Record<string, number> = {};
  const categories: Record<string, number> = {};
  for (const r of requests) {
    for (const i of r.items ?? []) {
      if (!weight(i)) continue;
      const month = String(r.confirmedDate ?? r.preferredDate).slice(0, 7);
      months[month] = (months[month] ?? 0) + weight(i);
      categories[i.categoryName] = (categories[i.categoryName] ?? 0) + weight(i);
    }
  }
  const monthly = Object.keys(months).sort().slice(-12).map((month) => ({ month, kg: months[month] }));
  const top = Object.entries(categories).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const due = requests.filter((r) => r.status === "AWAITING_PAYMENT");
  const count = (status: string) => requests.filter((r) => r.status === status).length;
  const stats = [
    ["Total requests", requests.length],
    ["Pending requests", count("REQUESTED")],
    ["Scheduled pickups", count("SCHEDULED")],
    ["Completed collections", count("COMPLETED")],
    ["Waste collected", `${Object.values(categories).reduce((a, b) => a + b, 0).toFixed(1)} kg`],
    ["Total paid", `৳${requests.filter((r) => r.paymentStatus === "PAID").reduce((sum, r) => sum + Number(r.finalFee ?? 0), 0)}`],
  ];
  const overview = [...new Set<string>(requests.map((r) => r.status))];
  const card = "min-w-0 rounded-2xl border bg-white p-4 shadow-sm sm:p-5";

  if (state === "loading") return <p className="p-6">Loading dashboard...</p>;
  if (state === "error") return <p className="break-words p-6 text-red-700">Could not load your requests. Check that the server is running, then refresh.</p>;

  return (
    <main className="mx-auto min-w-0 max-w-6xl space-y-6 p-4 sm:p-6 md:p-8">
      <div className="flex min-w-0 flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold sm:text-3xl">Hello, {session?.user?.name}</h1>
          <p className="text-sm text-slate-500">Your pickups and recycling at a glance.</p>
        </div>
        <Link href="/dashboard/request-pickup" className="w-full rounded-xl bg-primary px-4 py-2.5 text-center text-sm font-semibold text-white sm:w-auto">Request a pickup</Link>
      </div>

      <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className={card}>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 break-words font-heading text-3xl font-bold text-primary">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {overview.map((s) => <span key={s} className={statusClass(s)}>{s} {count(s)}</span>)}
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <section className={`${card} lg:col-span-2`}>
          <h2 className="mb-4 font-semibold">Waste collected by month (kg)</h2>
          {monthly.length ? (
            <div className="min-w-0">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={monthly} margin={{ left: -16, right: 4 }}>
                  <CartesianGrid vertical={false} stroke="#E5E0D3" />
                  <XAxis dataKey="month" fontSize={10} tick={{ fontSize: 10 }} />
                  <YAxis fontSize={11} width={38} />
                  <Tooltip />
                  <Bar dataKey="kg" fill="#485B38" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <p className="text-sm text-slate-500">Your chart appears after your first collection.</p>}
        </section>
        <section className={card}>
          <h2 className="mb-4 font-semibold">Your top categories</h2>
          {top.length === 0 && <p className="text-sm text-slate-500">Nothing collected yet.</p>}
          {top.map(([name, kg]) => (
            <div key={name} className="mb-3 min-w-0 text-sm">
              <div className="flex min-w-0 justify-between gap-2"><span className="break-words">{name}</span><span className="shrink-0">{kg.toFixed(1)} kg</span></div>
              <div className="mt-1 h-2 rounded-full bg-ivory">
                <div className="h-2 rounded-full bg-secondary" style={{ width: `${(kg / top[0][1]) * 100}%` }} />
              </div>
            </div>
          ))}
        </section>
      </div>

      <section className={`${card} overflow-x-auto`}>
        <h2 className="mb-3 font-semibold">Recent requests</h2>
        {requests.length === 0 ? <p className="text-sm text-slate-500">No requests yet. Request your first pickup.</p> : (
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="text-slate-500">
              <tr>{["Request", "Waste type", "Pickup date", "Status", "Amount"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {requests.slice(0, 5).map((r) => (
                <tr key={r._id} className="border-t">
                  <td className="max-w-[12rem] break-all p-3 font-semibold"><Link href={`/dashboard/requests/${r._id}`} className="underline">{r.requestNumber}</Link></td>
                  <td className="max-w-[12rem] break-words p-3">{r.items?.map((i: any) => i.categoryName).join(", ")}</td>
                  <td className="whitespace-nowrap p-3">{(r.confirmedDate ?? r.preferredDate)?.slice(0, 10)}</td>
                  <td className="p-3"><span className={statusClass(r.status)}>{r.status}</span></td>
                  <td className="whitespace-nowrap p-3">
                    ৳{r.finalFee ?? r.estimatedFee}
                    {r.status === "AWAITING_PAYMENT" && (
                      <button type="button" onClick={() => pay(r._id)} className="ml-3 rounded-lg bg-primary px-3 py-1.5 font-semibold text-white">Pay</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
