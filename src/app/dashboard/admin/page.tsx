"export default function AdminDashboardPage() {
  return (
    <div className=\"space-y-8\">
      <div className=\"flex items-center justify-between\">
        <div>
          <h2 className=\"text-2xl font-bold text-slate-900\">Admin Dashboard</h2>
          <p className=\"text-slate-600\">Manage waste requests, users, and platform analytics.</p>
        </div>
        <button className=\"rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition shadow-sm\">
          + Add Request
        </button>
      </div>

      {/* Stats Cards */}
      <div className=\"grid gap-6 md:grid-cols-2 lg:grid-cols-4\">
        <div className=\"rounded-2xl bg-white p-6 shadow-sm border border-slate-100\">
          <h3 className=\"text-sm font-semibold text-slate-500 uppercase tracking-wider\">Total Requests</h3>
          <p className=\"mt-1 text-3xl font-bold text-slate-900\">1,234</p>
        </div>
        <div className=\"rounded-2xl bg-white p-6 shadow-sm border border-slate-100\">
          <h3 className=\"text-sm font-semibold text-slate-500 uppercase tracking-wider\">Pending</h3>
          <p className=\"mt-1 text-3xl font-bold text-slate-900\">45</p>
        </div>
        <div className=\"rounded-2xl bg-white p-6 shadow-sm border border-slate-100\">
          <h3 className=\"text-sm font-semibold text-slate-500 uppercase tracking-wider\">Completed</h3>
          <p className=\"mt-1 text-3xl font-bold text-slate-900\">1,100</p>
        </div>
        <div className=\"rounded-2xl bg-white p-6 shadow-sm border border-slate-100\">
          <h3 className=\"text-sm font-semibold text-slate-500 uppercase tracking-wider\">Revenue</h3>
          <p className=\"mt-1 text-3xl font-bold text-slate-900\">\$24,500</p>
        </div>
      </div>

      {/* Requests Table */}
      <div className=\"rounded-2xl bg-white shadow-sm border border-slate-100 overflow-hidden\">
        <div className=\"border-b border-slate-100 bg-slate-50 px-6 py-4\">
          <h3 className=\"text-sm font-semibold text-slate-900 uppercase tracking-wider\">All Waste Requests</h3>
        </div>
        <div className=\"overflow-x-auto\">
          <table className=\"w-full text-sm text-left\">
            <thead className=\"bg-slate-50 text-slate-500 uppercase text-xs font-semibold\">
              <tr>
                <th className=\"px-6 py-3 text-left\">ID</th>
                <th className=\"px-6 py-3 text-left\">Customer</th>
                <th className=\"px-6 py-3 text-left\">Type</th>
                <th className=\"px-6 py-3 text-left\">Status</th>
                <th className=\"px-6 py-3 text-left\">Priority</th>
                <th className=\"px-6 py-3 text-left\">Date</th>
                <th className=\"px-6 py-3 text-left\">Actions</th>
              </tr>
            </thead>
            <tbody className=\"divide-y divide-slate-100\">
              <tr>
                <td className=\"px-6 py-4 font-medium text-slate-900\">WR-001</td>
                <td className=\"px-6 py-4 text-slate-900\">John Doe</td>
                <td className=\"px-6 py-4 text-slate-600\">Household Waste</td>
                <td className=\"px-6 py-4\">
                  <span className=\"inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700\">
                    <span className=\"relative h-1 w-1 rounded-full bg-amber-500\"></span>
                    Pending
                  </span>
                </td>
                <td className=\"px-6 py-4 text-slate-600\">Medium</td>
                <td className=\"px-6 py-4 text-slate-600\">Dec 22, 2026</td>
                <td className=\"px-6 py-4\">
                  <button className=\"text-sm font-medium text-emerald-600 hover:underline\">View</button>
                </td>
              </tr>
              <tr>
                <td className=\"px-6 py-4 font-medium text-slate-900\">WR-002</td>
                <td className=\"px-6 py-4 text-slate-900\">Jane Smith</td>
                <td className=\"px-6 py-4 text-slate-600\">Recycling</td>
                <td className=\"px-6 py-4\">
                  <span className=\"inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700\">
                    <span className=\"relative h-1 w-1 rounded-full bg-blue-500\"></span>
                    Assigned
                  </span>
                </td>
                <td className=\"px-6 py-4 text-slate-600\">High</td>
                <td className=\"px-6 py-4 text-slate-600\">Dec 21, 2026</td>
                <td className=\"px-6 py-4\">
                  <button className=\"text-sm font-medium text-emerald-600 hover:underline\">View</button>
                </td>
              </tr>
              <tr>
                <td className=\"px-6 py-4 font-medium text-slate-900\">WR-003</td>
                <td className=\"px-6 py-4 text-slate-900\">Bob Wilson</td>
                <td className=\"px-6 py-4 text-slate-600\">Hazardous</td>
                <td className=\"px-6 py-4\">
                  <span className=\"inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700\">
                    <span className=\"relative h-1 w-1 rounded-full bg-emerald-500\"></span>
                    Completed
                  </span>
                </td>
                <td className=\"px-6 py-4 text-slate-600\">Low</td>
                <td className=\"px-6 py-4 text-slate-600\">Dec 20, 2026</td>
                <td className=\"px-6 py-4\">
                  <button className=\"text-sm font-medium text-emerald-600 hover:underline\">View</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
