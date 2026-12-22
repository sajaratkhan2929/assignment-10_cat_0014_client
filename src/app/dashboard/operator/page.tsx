"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { fetchWithAuth } from "@/services/api";

export default function OperatorDashboardPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const data = await fetchWithAuth("/requests");
      setRequests(data.data || []);
    } catch (error) {
      console.error("Failed to fetch requests:", error);
    }
  };

  const handleStatusChange = async (requestId: string, status: string) => {
    try {
      const updated = await fetchWithAuth(`/requests/${requestId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      fetchRequests(); // Refresh the list
    } catch (error) {
      console.error("Failed to update request status:", error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Operator Dashboard</h2>
          <p className="text-slate-600">Manage and process assigned waste collection requests.</p>
        </div>
        <button
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition shadow-sm"
          onClick={() => router.push("/dashboard/operator")}
        >
          + Update Status
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">My Requests</h3>
          <p className="mt-1 text-3xl font-bold text-slate-900">{requests.length}</p>
        </div>
      </div>

      {/* My Assigned Requests */}
      <div className="rounded-2xl bg-white shadow-sm border border-slate-100 overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50 px-6 py-4">
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">My Assigned Requests</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-3 text-left">Request ID</th>
                <th className="px-6 py-3 text-left">Customer</th>
                <th className="px-6 py-3 text-left">Service Type</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-left">Scheduled</th>
                <th className="px-6 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-slate-500">
                    No assigned requests
                  </td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr key={req.id}>
                    <td className="px-6 py-4 font-medium text-slate-900">{req.id}</td>
                    <td className="px-6 py-4 text-slate-900">{req.customerName || "Unknown"}</td>
                    <td className="px-6 py-4 text-slate-600">{req.type || "Unknown"}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full bg-${getStatusColor(req.status)} px-2 py-0.5 text-xs font-semibold text-${getStatusTextColor(req.status)}`}
                      >
                        <span className="relative h-1 w-1 rounded-full bg-${getStatusColor(
                          req.status
                        )}"></span>
                        {req.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{req.date || ""}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleStatusChange(req.id, "in_progress")}
                          className="text-sm font-medium text-emerald-600 hover:underline"
                        >
                          Start
                        </button>
                        <button
                          onClick={() => handleStatusChange(req.id, "completed")}
                          className="text-sm font-medium text-emerald-600 hover:underline"
                        >
                          Complete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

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
