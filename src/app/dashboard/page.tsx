"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { authClient } from "@/services/auth-client";
import { fetchWithAuth } from "@/services/api";

export default function DashboardPage() {
  const [requests, setRequests] = useState<any[]>([]);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const data = await fetchWithAuth("/requests/me");
        setRequests(data.data || []);
      } catch (error) {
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

  function getStatusColor(status: string) {
    const colors: Record<string, string> = {
      pending: "slate-300",
      assigned: "blue-100",
      "in_progress": "emerald-100",
      completed: "green-100",
      cancelled: "red-100",
    };
    return colors[status.toLowerCase()] || "slate-300";
  }

  function getStatusTextColor(status: string) {
    const colors: Record<string, string> = {
      pending: "slate-700",
      assigned: "blue-700",
      "in_progress": "emerald-700",
      completed: "green-700",
      cancelled: "red-700",
    };
    return colors[status.toLowerCase()] || "slate-700";
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-xl font-bold text-white">
              ♻️
            </span>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              EcoWaste Dashboard
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard/profile"
              className="text-sm font-medium text-slate-700 hover:text-emerald-600 transition"
            >
              Profile
            </Link>
            <button type="button" onClick={async () => { await authClient.signOut(); window.location.assign("/login"); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition">Sign Out</button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-8 space-y-8">
        <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-8 text-white shadow-lg">
          <h1 className="text-3xl font-bold">Welcome to EcoWaste Hub</h1>
          <p className="mt-2 text-emerald-100">
            Manage your waste pickup requests, track recycling status, and contribute to a greener city.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">My Requests</h3>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                Active
              </span>
            </div>
            <p className="text-sm text-slate-500">
              View, schedule, and track status of your waste collection requests.
            </p>
            {requests.length > 0 ? (
              <div className="space-y-4">
                {requests.map((req) => (
                  <div key={req._id} className="p-4 border rounded border-emerald-100/50 hover:border-emerald-200 transition">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-slate-900">{req.requestNumber}</h4>
                        <p className="text-sm text-slate-500">Status: {req.status}</p>
                        <p className="text-sm text-slate-500">Scheduled: {req.preferredDate?.slice(0, 10) || 'N/A'}</p>
                        {req.status === "AWAITING_PAYMENT" && (
                          <button
                            type="button"
                            onClick={() => pay(req._id)}
                            className="mt-2 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white"
                          >
                            Pay ৳{req.finalFee}
                          </button>
                        )}
                      </div>
                      <div className="ml-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full bg-${getStatusColor(req.status)} px-2 py-0.5 text-xs font-semibold text-${getStatusTextColor(req.status)}`}
                        >
                          <span className="relative h-1 w-1 rounded-full bg-${getStatusColor(req.status)}"></span>
                          {req.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No requests found. Schedule a pickup to get started.
              </p>
            )}
            <Link
              href="/dashboard/request-pickup"
              className="inline-block font-semibold text-sm text-emerald-600 hover:underline mt-2"
            >
              Request Pickup &rarr;
            </Link>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Payments & Billing</h3>
              <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700">
                Secure
              </span>
            </div>
            <p className="text-sm text-slate-500">
              Complete payments for scheduled waste collection services via SSLCommerz.
            </p>
            <Link
              href="/dashboard/payments"
              className="inline-block font-semibold text-sm text-emerald-600 hover:underline"
            >
              View Payments &rarr;
            </Link>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">AI Assistant</h3>
              <span className="rounded-full bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700">
                Smart
              </span>
            </div>
            <p className="text-sm text-slate-500">
              Ask questions about recycling guidelines and waste disposal policies.
            </p>
            <Link
              href="/dashboard/chat"
              className="inline-block font-semibold text-sm text-emerald-600 hover:underline"
            >
              Open AI Chat &rarr;
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}