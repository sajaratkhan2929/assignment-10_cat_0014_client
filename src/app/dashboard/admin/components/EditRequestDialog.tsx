import React, { useState } from "react";
import { fetchWithAuth } from "../../../../services/api";
import { useRouter } from "next/navigation";

interface WasteRequest {
  id: string;
  customerName: string;
  type: string;
  status: "Pending" | "Assigned" | "In Progress" | "Completed" | "Cancelled";
  priority: "Low" | "Medium" | "High";
  date: string;
}

interface EditRequestDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (request: WasteRequest) => void;
  initialRequest?: WasteRequest;
}

export function EditRequestDialog({
  isOpen,
  onClose,
  onSubmit,
  initialRequest,
}: EditRequestDialogProps) {
  const [formData, setFormData] = useState({
    customerName: initialRequest?.customerName || "",
    type: initialRequest?.type || "",
    status: initialRequest?.status || "Pending",
    priority: initialRequest?.priority || "Medium",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updatedRequest = {
        ...formData,
        id: (initialRequest as any)?._id || "",
        date: new Date().toLocaleDateString(),
      };
      const updated = await fetchWithAuth(`/requests/${(initialRequest as any)?._id}`, {
        method: "PATCH",
        body: JSON.stringify(updatedRequest),
      });
      onSubmit(updated);
    } catch (error) {
      console.error("Failed to update request:", error);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl border border-slate-100">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">
          {initialRequest ? "Edit Request" : "Add New Request"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Customer Name
            </label>
            <input
              type="text"
              name="customerName"
              value={formData.customerName}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Waste Type
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="" disabled>
                Select waste type
              </option>
              <option value="Household Waste">Household Waste</option>
              <option value="Recycling">Recycling</option>
              <option value="Hazardous">Hazardous</option>
              <option value="Electronic Waste">Electronic Waste</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Priority
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="Pending">Pending</option>
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition"
            >
              {initialRequest ? "Update Request" : "Add Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}