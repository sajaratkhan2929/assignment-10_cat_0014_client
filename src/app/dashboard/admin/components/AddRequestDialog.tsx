import React, { useState } from "react";
import { fetchWithAuth } from "../../../../services/api";

interface AddRequestDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (request: {
    id: string;
    customerName: string;
    type: string;
    priority: "Low" | "Medium" | "High";
  }) => void;
}

export function AddRequestDialog({
  isOpen,
  onClose,
  onSubmit,
}: AddRequestDialogProps) {
  const [formData, setFormData] = useState({
    customerName: "",
    type: "",
    priority: "Medium",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newRequest = {
      id: `WR-${Date.now()}`,
      customerName: formData.customerName,
      type: formData.type,
      priority: formData.priority,
      status: "Pending",
      date: new Date().toLocaleDateString(),
    };
    try {
      const createdRequest = await fetchWithAuth("/requests", {
        method: "POST",
        body: JSON.stringify(newRequest),
      });
      onSubmit(createdRequest);
    } catch (error) {
      console.error("Failed to create request:", error);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl border border-slate-100">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Add New Request</h2>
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
              Add Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}