"use client";

import { useState, useEffect } from "react";
import { fetchWithAuth } from "@/services/api";
import { AddRequestDialog } from "./components/AddRequestDialog";
import { EditRequestDialog } from "./components/EditRequestDialog";

export default function AdminDashboardPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editRequest, setEditRequest] = useState<any>(null);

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

  const handleAddRequest = async (requestData: any) => {
    try {
      await fetchWithAuth("/requests", {
        method: "POST",
        body: JSON.stringify(requestData),
      });
      fetchRequests();
      setShowAddDialog(false);
    } catch (error) {
      console.error("Failed to add request:", error);
    }
  };

  const handleEditRequest = async (requestData: any) => {
    try {
      await fetchWithAuth(`/requests/${editRequest._id}`, {
        method: "PATCH",
        body: JSON.stringify(requestData),
      });
      fetchRequests();
      setEditRequest(null);
    } catch (error) {
      console.error("Failed to edit request:", error);
    }
  };

  const handleDeleteRequest = async (id: string) => {
    if (!confirm("Are you sure you want to delete this request?")) return;
    try {
      await fetchWithAuth(`/requests/${id}`, {
        method: "DELETE",
      });
      fetchRequests();
    } catch (error) {
      console.error("Failed to delete request:", error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Admin Dashboard</h2>
          <p className="text-slate-600">Manage waste requests, users, and platform analytics.</p>
        </div>
        <button
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition shadow-sm"
          onClick={() => setShowAddDialog(true)}
        >
          + Add Request
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Requests</h3>
          <p className="mt-1 text-3xl font-bold text-slate-900">{requests.length}</p>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Pending</h3>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {requests.filter((r) => r.status === "pending").length}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Completed</h3>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {requests.filter((r) => r.status === "completed").length}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Revenue</h3>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            ${requests.reduce((sum, r) => sum + (r.amount || 0), 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Requests Table */}
      <div className="rounded-2xl bg-white shadow-sm border border-slate-100 overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50 px-6 py-4">
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">All Waste Requests</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-3 text-left">ID</th>
                <th className="px-6 py-3 text-left">Customer</th>
                <th className="px-6 py-3 text-left">Type</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-left">Priority</th>
                <th className="px-6 py-3 text-left">Date</th>
                <th className="px-6 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-slate-500">
                    No requests found
                  </td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr key={req._id}>
                    <td className="px-6 py-4 font-medium text-slate-900">{req._id}</td>
                    <td className="px-6 py-4 text-slate-900">{req.customerName || "Unknown"}</td>
                    <td className="px-6 py-4 text-slate-600">{req.type || "Unknown"}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full bg-${getStatusColor(req.status)} px-2 py-0.5 text-xs font-semibold text-${getStatusTextColor(req.status)}`}
                      >
                        <span className="relative h-1 w-1 rounded-full bg-${getStatusColor(req.status)}"></span>
                        {req.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{req.priority || "Medium"}</td>
                    <td className="px-6 py-4 text-slate-600">{req.date || ""}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEditRequest(req)}
                          className="text-sm font-medium text-emerald-600 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteRequest(req._id)}
                          className="text-sm font-medium text-red-600 hover:underline"
                        >
                          Delete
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

      {showAddDialog && <AddRequestDialog
        isOpen={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onSubmit={handleAddRequest}
      />}
      {editRequest && <EditRequestDialog
        initialRequest={editRequest}
        isOpen={!!editRequest}
        onClose={() => setEditRequest(null)}
        onSubmit={handleEditRequest}
      />}
    </div>
  );
}

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    pending: "amber-100",
    assigned: "blue-100",
    in_progress: "emerald-100",
    completed: "green-100",
    cancelled: "red-100",
  };
  return colors[status.toLowerCase()] || "slate-300";
}

function getStatusTextColor(status: string) {
  const colors: Record<string, string> = {
    pending: "amber-700",
    assigned: "blue-700",
    in_progress: "emerald-700",
    completed: "green-700",
    cancelled: "red-700",
  };
  return colors[status.toLowerCase()] || "slate-700";
}