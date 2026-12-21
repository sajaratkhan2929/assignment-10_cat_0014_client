"export default function OperatorDashboardPage() {
  return (
    <div className=\"space-y-8\">
      <div className=\"flex items-center justify-between\">
        <div>
          <h2 className=\"text-2xl font-bold text-slate-900\">Operator Dashboard</h2>
          <p className=\"text-slate-600\">Manage and process assigned waste collection requests.</p>
        </div>
        <button className=\"rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition shadow-sm\">
          + Update Status
        </button>
      </div>

      {/* Stats Cards */}
      <div className=\"grid gap-6 md:grid-cols-2 lg:grid-cols-4\">
        <div className=\"rounded-2xl bg-white p-6 shadow-sm border border-slate-100\">
          <h3 className=\"text-sm font-semibold text-slate-500 uppercase tracking-wider\">My Requests</h3>
          <p className=\"mt-1 text-3xl font-bold text-slate-900\">28</p>
        </div>
        <div className=\"rounded-2xl bg-white p-6 shadow-sm border border-slate-100\">
          <h3 className=\"text-sm font-semibold text-slate-500 uppercase tracking-wider\">Pending</h3>
          <p className=\"mt-1 text-3xl font-bold text-slate-900\">12</p>
        </div>
        <div className=\"rounded-2xl bg-white p-6 shadow-sm border border-slate-100\">
          <h3 className=\"text-sm font-semibold text-slate-500 uppercase tracking-wider\">Completed Today</h3>
          <p className=\"mt-1 text-3xl font-bold text-slate-900\">8</p>
        </div>
        <div className=\"rounded-2xl bg-white p-6 shadow-sm border border-slate-100\">
          <h3 className=\"text-sm font-semibold text-slate-500 uppercase tracking-wider\">On Route</h3>
          <p className=\"mt-1 text-3xl font-bold text-slate-900\">4</p>
        </div>
      </div>

      {/* My Assigned Requests */}
      <div className=\"rounded-2xl bg-white shadow-sm border border-slate-100 overflow-hidden\">
        <div className=\"border-b border-slate-100 bg-slate-50 px-6 py-4\">
          <h3 className=\"text-sm font-semibold text-slate-900 uppercase tracking-wider\">My Assigned Requests</h3>
        </div>
        <div className=\"overflow-x-auto\">
          <table className=\"w-full text-sm text-left\">
            <thead className=\"bg-slate-50 text-slate-500 uppercase text-xs font-semibold\">
              <tr>
                <th className=\"px-6 py-3 text-left\">Request ID</th>
                <th className=\"px-6 py-3 text-left\">Customer</th>
                <th className=\"px-6 py-3 text-left\">Service Type</th>
                <th className=\"px-6 py-3 text-left\">Status</th>
                <th className=\"px-6 py-3 text-left\">Scheduled</th>
                <th className=\"px-6 py-3 text-left\">Actions</th>
              </tr>
            </thead>
            <tbody className=\"divide-y divide-slate-100\">
              <tr>
                <td className=\"px-6 py-4 font-medium text-slate-900\">WR-045</td>
                <td className=\"px-6 py-4 text-slate-900\">Alice Johnson</td>
                <td className=\"px-6 py-4 text-slate-600\">Household Pickup</td>
                <td className=\"px-6 py-4\">
                  <span className=\"inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700\">
                    <span className=\"relative h-1 w-1 rounded-full bg-blue-500\"></span>
                    Assigned
                  </span>
                </td>
                <td className=\"px-6 py-4 text-slate-600\">Dec 22, 2026 · 10:00 AM</td>
                <td className=\"px-6 py-4\">
                  <button className=\"text-sm font-medium text-emerald-600 hover:underline\">Start</button>
                </td>
              </tr>
              <tr>
                <td className=\"px-6 py-4 font-medium text-slate-900\">WR-046</td>
                <td className=\"px-6 py-4 text-slate-900\">Mike Chen</td>
                <td className=\"px-6 py-4 text-slate-600\">Recycling Collection</td>
                <td className=\"px-6 py-4\">
                  <span className=\"inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700\">
                    <span className=\"relative h-1 w-1 rounded-full bg-blue-500\"></span>
                    Assigned
                  </span>
                </td>
                <td className=\"px-6 py-4 text-slate-600\">Dec 22, 2026 · 2:00 PM</td>
                <td className=\"px-6 py-4\">
                  <button className=\"text-sm font-medium text-emerald-600 hover:underline\">Start</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
