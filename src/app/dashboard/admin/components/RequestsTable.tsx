import React, { useState } from "react";

interface WasteRequest {
  id: string;
  customerName: string;
  type: string;
  status: "Pending" | "Assigned" | "In Progress" | "Completed" | "Cancelled";
  priority: "Low" | "Medium" | "High";
  date: string;
}

interface RequestsTableProps {
  requests: WasteRequest[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onStatusUpdate?: (id: string, status: string) => void;
}

export function RequestsTable({
  requests,
  onView,
  onEdit,
  onStatusUpdate,
}: RequestsTableProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const totalPages = Math.ceil(requests.length / pageSize);
  const paginatedRequests = requests.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  return (
    <div className="rounded-2xl bg-white shadow-sm border border-slate-100 overflow-hidden">
      <div className="border-b border-slate-100 bg-slate-50 px-6 py-4">
        <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
          All Waste Requests
        </h3>
      </div>

      <div className="p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Status filter */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-slate-700">
              Status:
            </label>
            <select
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              onChange={(e) => {
                // Status filter would be handled by server-side filtering
                // For now we just update the state but keep all requests
                const selectedStatus = e.target.value;
                // Could trigger a filter event here
              }}
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          {/* Page size selector */}
          <div className="text-sm text-slate-500">
            Show{
              <select
                value={pageSize}
                className="ml-1 rounded-lg border border-slate-300 px-2 py-1 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                onChange={(e) => setPageSize(Number(e.target.value))}
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            } requests per page.
          </div>
        </div>

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 my-4">
            {[...Array(totalPages).keys()].map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setPage(pageNum + 1)}
                className={`px-3 py-1 rounded-md text-sm font-medium ${
                  page === pageNum + 1 ? "bg-emerald-600 text-white" : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                {pageNum + 1}
              </button>
            ))}
          </div>
        )}

        {/* No requests message */}
        {requests.length === 0 && (
          <p className="text-center text-slate-400 py-8">
            No waste requests found.
          </p>
        )}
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
            {paginatedRequests.map((req) => (
              <tr key={req.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-medium text-slate-900">{req.id}</td>
                <td className="px-6 py-4 text-slate-900">{req.customerName}</td>
                <td className="px-6 py-4 text-slate-600">{req.type}</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1 rounded-full bg-">
                    <span className="relative h-1 w-1 rounded-full bg-"></span>
                    {req.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-600">{req.priority}</td>
                <td className="px-6 py-4 text-slate-600">{req.date}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      className="text-sm font-medium text-emerald-600 hover:underline"
                      onClick={() => onView(req.id)}
                    >
                      View
                    </button>
                    <button
                      className="text-sm font-medium text-teal-600 hover:underline"
                      onClick={() => onEdit(req.id)}
                    >
                      Edit
                    </button>
                    {onStatusUpdate && (
                      <>
                        <button
                          className="text-sm font-medium text-blue-600 hover:underline"
                          onClick={() => onStatusUpdate(req.id, "pending")}
                        >
                          Pending
                        </button>
                        <button
                          className="text-sm font-medium text-emerald-600 hover:underline"
                          onClick={() => onStatusUpdate(req.id, "accepted")}
                        >
                          Accepted
                        </button>
                        <button
                          className="text-sm font-medium text-amber-600 hover:underline"
                          onClick={() => onStatusUpdate(req.id, "in_progress")}
                        >
                          In Progress
                        </button>
                        <button
                          className="text-sm font-medium text-green-600 hover:underline"
                          onClick={() => onStatusUpdate(req.id, "completed")}
                        >
                          Completed
                        </button>
                        <button
                          className="text-sm font-medium text-red-600 hover:underline"
                          onClick={() => onStatusUpdate(req.id, "cancelled")}
                        >
                          Cancelled
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}