import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  FileText,
  Home,
  MapPin,
  MessageSquare,
  Plus,
  RefreshCw,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { apiRequest } from "../lib/api";
import { Badge, Button, Card, LoadingState, PageHeader } from "../components/ui";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/api/admin/dashboard");
      setData(res.data);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  if (loading) return <LoadingState label="Loading dashboard metrics..." />;

  const stats = data?.stats ?? {};
  const cards = [
    { label: "Total Properties", value: stats.totalProperties ?? 0, icon: Home, accent: "text-[#071D3A]" },
    { label: "Secondary Listings", value: stats.secondaryProperties ?? 0, icon: Home, accent: "text-[#4B0C19]" },
    { label: "Off-Plan Projects", value: stats.offPlanProjects ?? 0, icon: Sparkles, accent: "text-[#4B0C19]" },
    { label: "Active Listings", value: stats.activeListings ?? 0, icon: Home, accent: "text-emerald-700" },
    { label: "Sold / Rented", value: `${stats.soldProperties ?? 0} / ${stats.rentedProperties ?? 0}`, icon: Home, accent: "text-slate-700" },
    { label: "Developers", value: stats.totalDevelopers ?? 0, icon: Building2, accent: "text-[#071D3A]" },
    { label: "Agents", value: stats.totalAgents ?? 0, icon: UserCheck, accent: "text-[#071D3A]" },
    { label: "Areas & Communities", value: stats.totalAreas ?? 0, icon: MapPin, accent: "text-[#071D3A]" },
    { label: "Total Enquiries", value: stats.totalEnquiries ?? 0, icon: MessageSquare, accent: "text-[#4B0C19]" },
    { label: "New Enquiries", value: stats.newEnquiries ?? 0, icon: MessageSquare, accent: "text-amber-700" },
    { label: "Published Blogs", value: stats.publishedBlogs ?? 0, icon: FileText, accent: "text-emerald-700" },
    { label: "Draft Blogs", value: stats.draftBlogs ?? 0, icon: FileText, accent: "text-slate-600" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle="Real-time overview of Bulganins UAE inventory, leads, content, and PropertyAster integrations."
        actions={
          <>
            <Button variant="secondary" onClick={() => void load()}>
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </Button>
            <Link to="/properties">
              <Button variant="navy">
                <Plus className="w-3.5 h-3.5" /> Manage Properties
              </Button>
            </Link>
            <Link to="/off-plan">
              <Button>
                <Sparkles className="w-3.5 h-3.5" /> Off-Plan Projects
              </Button>
            </Link>
          </>
        }
      />

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800">
          {error} — Ensure the backend server (`http://localhost:5000`) and MySQL database are running.
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label} className="p-5 flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[#69717A] font-semibold">
                  {c.label}
                </div>
                <div className={`font-display text-3xl font-bold mt-1 ${c.accent}`}>{c.value}</div>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#F6F6F5] flex items-center justify-center text-[#071D3A]">
                <Icon className="w-4 h-4" />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Integration Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#071D3A]">PropertyAster API Status</h2>
            <Link to="/integrations" className="text-xs font-semibold text-[#4B0C19] hover:underline">
              Configure →
            </Link>
          </div>
          <div className="space-y-3">
            {(data?.integrations ?? []).length === 0 ? (
              <p className="text-xs text-[#69717A]">No integrations seeded yet.</p>
            ) : (
              (data?.integrations ?? []).map((intg: any) => (
                <div key={intg.id} className="p-4 rounded-xl bg-[#FAFAF9] border border-black/10 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1D2025]">{intg.name}</span>
                    <Badge tone={intg.isEnabled && intg.isConfigured ? "success" : "warning"}>
                      {intg.isConfigured ? (intg.isEnabled ? "Active" : "Paused") : "Not Configured"}
                    </Badge>
                  </div>
                  <div className="text-[11px] text-[#69717A]">
                    Schedule: <code>{intg.syncCron}</code> · Last sync:{" "}
                    {intg.lastSyncAt ? new Date(intg.lastSyncAt).toLocaleString() : "Never"}
                  </div>
                  {intg.lastSyncMessage && (
                    <div className="text-[11px] text-[#69717A] truncate">{intg.lastSyncMessage}</div>
                  )}
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#071D3A]">Recent Activity</h2>
            <Link to="/audit" className="text-xs font-semibold text-[#4B0C19] hover:underline">
              View All →
            </Link>
          </div>
          <div className="space-y-2.5 max-h-72 overflow-y-auto admin-scroll">
            {(data?.recentActivities ?? []).length === 0 ? (
              <p className="text-xs text-[#69717A]">No recent activities recorded yet.</p>
            ) : (
              (data?.recentActivities ?? []).map((act: any) => (
                <div key={act.id} className="flex items-start justify-between gap-3 py-2 border-b border-black/5 last:border-none">
                  <div>
                    <div className="text-xs text-[#1D2025] font-medium">
                      {act.summary ?? `${act.action} on ${act.module}`}
                    </div>
                    <div className="text-[10px] text-[#69717A]">
                      {act.user?.name ?? "System"} · {act.module}
                    </div>
                  </div>
                  <span className="text-[10px] text-[#69717A] shrink-0">
                    {new Date(act.createdAt).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Recent Sync Logs */}
      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-black/10 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#071D3A]">Recent Sync History</h2>
          <Link to="/integrations" className="text-xs font-semibold text-[#4B0C19] hover:underline">
            Full Sync Console →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
              <tr>
                <th className="px-5 py-3">Integration</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Fetched / Created / Updated</th>
                <th className="px-5 py-3">Started</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {(data?.recentSyncs ?? []).length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-[#69717A]">
                    No synchronisations run yet.
                  </td>
                </tr>
              ) : (
                (data?.recentSyncs ?? []).map((log: any) => (
                  <tr key={log.id}>
                    <td className="px-5 py-3 font-medium">{log.integration?.name ?? "-"}</td>
                    <td className="px-5 py-3 capitalize">{log.syncType}</td>
                    <td className="px-5 py-3">
                      <Badge
                        tone={
                          log.status === "success"
                            ? "success"
                            : log.status === "failed"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {log.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      {log.recordsFetched} / {log.recordsCreated} / {log.recordsUpdated}
                    </td>
                    <td className="px-5 py-3 text-[#69717A]">
                      {new Date(log.startedAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
