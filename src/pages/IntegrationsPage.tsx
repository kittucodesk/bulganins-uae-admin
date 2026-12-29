import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Save } from "lucide-react";
import { apiRequest } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { Badge, Button, Card, Field, Input, LoadingState, PageHeader, Select, Textarea } from "../components/ui";

export default function IntegrationsPage() {
  const toast = useToast();
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<Record<string, any>>({});
  const [syncingType, setSyncingType] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [intRes, logRes] = await Promise.all([
        apiRequest<any[]>("/api/admin/integrations"),
        apiRequest<any[]>("/api/admin/sync/logs", { params: { page: 1, limit: 20 } }),
      ]);
      setIntegrations(intRes.data);
      setLogs(logRes.data);
      const nextDrafts: Record<string, any> = {};
      for (const i of intRes.data) {
        nextDrafts[i.type] = {
          baseUrl: i.baseUrl ?? "",
          apiKey: "",
          authMethod: i.authMethod ?? "bearer",
          syncCron: i.syncCron ?? "0 */4 * * *",
          isEnabled: Boolean(i.isEnabled),
          endpointsConfig: JSON.stringify(i.endpointsConfig ?? { listPath: "", pageParam: "page", limitParam: "limit", itemsPath: "data" }, null, 2),
          fieldMappingConfig: JSON.stringify(i.fieldMappingConfig ?? {}, null, 2),
        };
      }
      setDrafts(nextDrafts);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const saveIntegration = async (type: string) => {
    const d = drafts[type];
    try {
      const payload: Record<string, any> = {
        baseUrl: d.baseUrl || null,
        authMethod: d.authMethod,
        syncCron: d.syncCron,
        isEnabled: d.isEnabled,
        endpointsConfig: JSON.parse(d.endpointsConfig || "{}"),
        fieldMappingConfig: JSON.parse(d.fieldMappingConfig || "{}"),
      };
      if (d.apiKey) payload.apiKey = d.apiKey;
      await apiRequest(`/api/admin/integrations/${type}`, { method: "PUT", body: JSON.stringify(payload) });
      toast.success("Integration configuration saved (credentials encrypted).");
      void load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const triggerSync = async (type: string, subPath = "") => {
    setSyncingType(subPath ? `${type}:${subPath}` : type);
    try {
      const endpoint =
        type === "propertyaster_secondary"
          ? "/api/admin/sync/secondary"
          : `/api/admin/sync/offplan${subPath ? `/${subPath}` : ""}`;
      const res = await apiRequest(endpoint, { method: "POST", body: JSON.stringify({ syncType: "full" }) });
      if (res.data?.status === "failed") {
        toast.error(res.data.errorSummary ?? "Sync failed");
      } else {
        toast.success(`Sync completed${subPath ? ` (${subPath})` : ""}: ${res.data?.status ?? "ok"}`);
      }
      void load();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSyncingType(null);
    }
  };

  if (loading) return <LoadingState label="Loading integrations..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="PropertyAster Integrations & Sync"
        subtitle="Two strictly separate API integrations with encrypted credentials, verified field mappings, and sync logs."
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {integrations.map((intg) => {
          const d = drafts[intg.type] ?? {};
          return (
            <Card key={intg.id} className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#071D3A]">{intg.name}</h2>
                  <p className="text-[11px] font-mono text-[#69717A]">{intg.type}</p>
                </div>
                <Badge tone={intg.isConfigured ? (intg.isEnabled ? "success" : "warning") : "danger"}>
                  {intg.isConfigured ? (intg.isEnabled ? "Active" : "Paused") : "Needs Docs"}
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <Field label="Base URL">
                    <Input value={d.baseUrl ?? ""} onChange={(e) => setDrafts({ ...drafts, [intg.type]: { ...d, baseUrl: e.target.value } })} placeholder="https://api.propertyaster.ae/v1" />
                  </Field>
                </div>
                <Field label="API Key / Token" hint={intg.hasApiKey ? "Key stored encrypted. Leave blank to keep." : "Stored AES-256-GCM encrypted."}>
                  <Input type="password" value={d.apiKey ?? ""} onChange={(e) => setDrafts({ ...drafts, [intg.type]: { ...d, apiKey: e.target.value } })} placeholder="Enter API key" />
                </Field>
                <Field label="Auth Method">
                  <Select value={d.authMethod ?? "bearer"} onChange={(e) => setDrafts({ ...drafts, [intg.type]: { ...d, authMethod: e.target.value } })}>
                    <option value="bearer">Bearer Token</option>
                    <option value="api_key_header">X-API-Key Header</option>
                    <option value="basic">Basic Auth</option>
                    <option value="custom">Custom Header</option>
                  </Select>
                </Field>
                <Field label="Cron Schedule">
                  <Input value={d.syncCron ?? ""} onChange={(e) => setDrafts({ ...drafts, [intg.type]: { ...d, syncCron: e.target.value } })} />
                </Field>
                <label className="flex items-center gap-2 text-xs pt-5 cursor-pointer">
                  <input type="checkbox" checked={Boolean(d.isEnabled)} onChange={(e) => setDrafts({ ...drafts, [intg.type]: { ...d, isEnabled: e.target.checked } })} />
                  Enable Scheduled Sync
                </label>
                <div className="sm:col-span-2">
                  <Field label="Endpoints Config (JSON)">
                    <Textarea rows={4} className="font-mono text-[11px]" value={d.endpointsConfig ?? ""} onChange={(e) => setDrafts({ ...drafts, [intg.type]: { ...d, endpointsConfig: e.target.value } })} />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Verified Field Mapping (JSON)">
                    <Textarea rows={5} className="font-mono text-[11px]" value={d.fieldMappingConfig ?? ""} onChange={(e) => setDrafts({ ...drafts, [intg.type]: { ...d, fieldMappingConfig: e.target.value } })} />
                  </Field>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/10">
                <Button variant="navy" onClick={() => void saveIntegration(intg.type)}>
                  <Save className="w-3.5 h-3.5" /> Save Config
                </Button>
                <Button onClick={() => void triggerSync(intg.type)} disabled={Boolean(syncingType)}>
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingType === intg.type ? "animate-spin" : ""}`} />
                  {syncingType === intg.type ? "Syncing..." : "Run Full Sync"}
                </Button>
              </div>
              {intg.type === "propertyaster_offplan" && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {[
                    { label: "Sync Masters", path: "masters" },
                    { label: "Sync Districts", path: "districts" },
                    { label: "Sync Developers", path: "developers" },
                    { label: "Sync Projects", path: "projects" },
                  ].map((s) => (
                    <Button
                      key={s.path}
                      variant="secondary"
                      size="sm"
                      disabled={Boolean(syncingType)}
                      onClick={() => void triggerSync(intg.type, s.path)}
                    >
                      {syncingType === `${intg.type}:${s.path}` ? "Syncing..." : s.label}
                    </Button>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-black/10">
          <h2 className="font-display text-xl font-bold text-[#071D3A]">Sync History & Error Logs</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
              <tr>
                <th className="px-5 py-3">Integration</th>
                <th className="px-5 py-3">Trigger</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Stats (F/C/U/R/Err)</th>
                <th className="px-5 py-3">Summary / Error</th>
                <th className="px-5 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {logs.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-8 text-center text-[#69717A]">No sync runs recorded yet.</td></tr>
              ) : (
                logs.map((l) => (
                  <tr key={l.id}>
                    <td className="px-5 py-3 font-medium">{l.integration?.name ?? "-"}</td>
                    <td className="px-5 py-3 capitalize">{l.triggerSource}</td>
                    <td className="px-5 py-3">
                      <Badge tone={l.status === "success" ? "success" : l.status === "failed" ? "danger" : "warning"}>{l.status}</Badge>
                    </td>
                    <td className="px-5 py-3">{l.recordsFetched}/{l.recordsCreated}/{l.recordsUpdated}/{l.recordsRemoved}/{l.recordsFailed}</td>
                    <td className="px-5 py-3 text-[#69717A] max-w-xs truncate">{l.errorSummary ?? l.details?.summary ?? "-"}</td>
                    <td className="px-5 py-3 text-[#69717A]">{new Date(l.startedAt).toLocaleString()}</td>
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
