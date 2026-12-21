"import { authClient } from \"@/services/auth-client\";
import Link from \"next/link\";

export default async function DashboardPage() {
  return (
    <div className=\"min-h-screen bg-slate-50\">
      {/* Navbar */}
      <header className=\"border-b border-slate-200 bg-white\">
        <div className=\"mx-auto flex max-w-7xl items-center justify-between px-6 py-4\">
          <div className=\"flex items-center gap-2\">
            <span className=\"flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-xl font-bold text-white\">
              ♻️
            </span>
            <span className=\"text-xl font-bold tracking-tight text-slate-900\">
              EcoWaste Dashboard
            </span>
          </div>
          <div className=\"flex items-center gap-4\">
            <Link
              href=\"/dashboard/profile\"
              className=\"text-sm font-medium text-slate-700 hover:text-emerald-600 transition\"
            >
              Profile
            </Link>
            <Link
              href=\"/login\"
              className=\"rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition\"
            >
              Sign Out
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className=\"mx-auto max-w-7xl px-6 py-8 space-y-8\">
        <div className=\"rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-8 text-white shadow-lg\">
          <h1 className=\"text-3xl font-bold\">Welcome to EcoWaste Hub</h1>
          <p className=\"mt-2 text-emerald-100\">
            Manage your waste pickup requests, track recycling status, and contribute to a greener city.
          </p>
        </div>

        <div className=\"grid gap-6 md:grid-cols-3\">
          <div className=\"rounded-2xl bg-white p-6 shadow-sm border border-slate-100 space-y-4\">
            <div className=\"flex items-center justify-between\">
              <h3 className=\"font-semibold text-slate-900\">My Requests</h3>
              <span className=\"rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700\">
                Active
              </span>
            </div>
            <p className=\"text-sm text-slate-500\">
              View, schedule, and track status of your waste collection requests.
            </p>
            <Link
              href=\"/dashboard/requests\"
              className=\"inline-block font-semibold text-sm text-emerald-600 hover:underline\"
            >
              Manage Requests &rarr;
            </Link>
          </div>

          <div className=\"rounded-2xl bg-white p-6 shadow-sm border border-slate-100 space-y-4\">
            <div className=\"flex items-center justify-between\">
              <h3 className=\"font-semibold text-slate-900\">Payments & Billing</h3>
              <span className=\"rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700\">
                Secure
              </span>
            </div>
            <p className=\"text-sm text-slate-500\">
              Complete payments for scheduled waste collection services via SSLCommerz.
            </p>
            <Link
              href=\"/dashboard/payments\"
              className=\"inline-block font-semibold text-sm text-emerald-600 hover:underline\"
            >
              View Payments &rarr;
            </Link>
          </div>

          <div className=\"rounded-2xl bg-white p-6 shadow-sm border border-slate-100 space-y-4\">
            <div className=\"flex items-center justify-between\">
              <h3 className=\"font-semibold text-slate-900\">AI Assistant</h3>
              <span className=\"rounded-full bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700\">
                Smart
              </span>
            </div>
            <p className=\"text-sm text-slate-500\">
              Ask questions about recycling guidelines and waste disposal policies.
            </p>
            <Link
              href=\"/dashboard/chat\"
              className=\"inline-block font-semibold text-sm text-emerald-600 hover:underline\"
            >
              Open AI Chat &rarr;
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
