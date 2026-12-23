import { useCallback, useEffect, useState } from "react";
import { Download, MessageSquare, Search } from "lucide-react";
import { apiRequest, downloadFile, type ApiPagination } from "../lib/api";
import { useToast } from "../context/ToastContext";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  LoadingState,
  Modal,
  PageHeader,
  PaginationBar,
  Select,
  Textarea,
} from "../components/ui";

const STATUSES = ["new", "contacted", "follow_up", "qualified", "converted", "closed", "spam"];

export default function EnquiriesPage() {
  const toast = useToast();
  const [tab, setTab] = useState<"leads" | "newsletter">("leads");
  const [items, setItems] = useState<any[]>([]);
  const [pagination, setPagination] = useState<ApiPagination>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);

  const [activeLead, setActiveLead] = useState<any>(null);
  const [noteText, setNoteText] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === "leads") {
        const res = await apiRequest<any[]>("/api/admin/enquiries", {
          params: {
            page,
            limit: 15,
            search: search || undefined,
            status: statusFilter || undefined,
            type: typeFilter || undefined,
          },
        });
        setItems(res.data);
        setPagination(res.pagination);
      } else {
        const res = await apiRequest<any[]>("/api/admin/enquiries/newsletter/subscribers", {
          params: { page, limit: 20 },
        });
        setItems(res.data);
        setPagination(res.pagination);
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [tab, page, search, statusFilter, typeFilter, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateStatus = async (id: number, leadStatus: string) => {
    try {
      await apiRequest(`/api/admin/enquiries/${id}`, {
        method: "PUT",
        body: JSON.stringify({ leadStatus }),
      });
      toast.success("Lead status updated.");
      void load();
      if (activeLead?.id === id) setActiveLead({ ...activeLead, leadStatus });
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const addNote = async () => {
    if (!activeLead || !noteText.trim()) return;
    try {
      const res = await apiRequest(`/api/admin/enquiries/${activeLead.id}/notes`, {
        method: "POST",
        body: JSON.stringify({ note: noteText.trim() }),
      });
      setActiveLead({ ...activeLead, notes: [res.data, ...(activeLead.notes ?? [])] });
      setNoteText("");
      toast.success("Internal note added.");
      void load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const exportCsv = async () => {
    try {
      await downloadFile("/api/admin/enquiries/export/csv", `bulganins-enquiries-${Date.now()}.csv`);
      toast.success("CSV exported.");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Enquiries & Leads"
        subtitle="Centralized lead pipeline across property, off-plan, contact, valuation, and newsletter forms."
        actions={
          <Button variant="navy" onClick={() => void exportCsv()}>
            <Download className="w-3.5 h-3.5" /> Export CSV
          </Button>
        }
      />

      <div className="flex items-center gap-2">
        <Button variant={tab === "leads" ? "primary" : "secondary"} onClick={() => { setTab("leads"); setPage(1); }}>
          Enquiries
        </Button>
        <Button variant={tab === "newsletter" ? "primary" : "secondary"} onClick={() => { setTab("newsletter"); setPage(1); }}>
          Newsletter Subscribers
        </Button>
      </div>

      {tab === "leads" && (
        <Card className="p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-[#69717A] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input placeholder="Search name, email, phone, ref..." value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} className="pl-9" />
          </div>
          <Select value={statusFilter} onChange={(e) => { setPage(1); setStatusFilter(e.target.value); }}>
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s.replace("_", " ")}</option>
            ))}
          </Select>
          <Select value={typeFilter} onChange={(e) => { setPage(1); setTypeFilter(e.target.value); }}>
            <option value="">All Types</option>
            {["property", "offplan", "contact", "valuation", "sell", "agent", "general", "golden_visa", "career"].map((t) => (
              <option key={t} value={t}>{t.replace("_", " ")}</option>
            ))}
          </Select>
        </Card>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState title={tab === "leads" ? "No enquiries yet" : "No newsletter subscribers yet"} />
        ) : tab === "leads" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
                <tr>
                  <th className="px-5 py-3">Lead</th>
                  <th className="px-5 py-3">Type / Reference</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Received</th>
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {items.map((e) => (
                  <tr key={e.id} className="hover:bg-[#FAFAF9]/60">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-[#1D2025]">{e.fullName}</div>
                      <div className="text-[11px] text-[#69717A]">{e.email} · {e.phone}</div>
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone="navy">{String(e.enquiryType).replace("_", " ")}</Badge>
                      {e.referenceText && <div className="text-[11px] text-[#69717A] mt-0.5">{e.referenceText}</div>}
                    </td>
                    <td className="px-5 py-3">
                      <Select
                        value={e.leadStatus}
                        onChange={(ev) => void updateStatus(e.id, ev.target.value)}
                        className="w-36 py-1"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s.replace("_", " ")}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="px-5 py-3 text-[#69717A]">{new Date(e.createdAt).toLocaleString()}</td>
                    <td className="px-5 py-3 text-right">
                      <Button variant="secondary" size="sm" onClick={() => setActiveLead(e)}>
                        <MessageSquare className="w-3.5 h-3.5" /> View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
                <tr>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Source Page</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Subscribed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {items.map((s) => (
                  <tr key={s.id}>
                    <td className="px-5 py-3 font-medium">{s.email}</td>
                    <td className="px-5 py-3 text-[#69717A]">{s.sourcePage ?? "/"}</td>
                    <td className="px-5 py-3">
                      <Badge tone={s.isActive ? "success" : "neutral"}>{s.isActive ? "Active" : "Unsubscribed"}</Badge>
                    </td>
                    <td className="px-5 py-3 text-[#69717A]">{new Date(s.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <PaginationBar pagination={pagination} onPageChange={setPage} />
      </Card>

      <Modal
        open={Boolean(activeLead)}
        title={`Lead #${activeLead?.id} — ${activeLead?.fullName ?? ""}`}
        onClose={() => setActiveLead(null)}
        maxWidth="max-w-2xl"
      >
        {activeLead && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#FAFAF9] border border-black/10">
              <div><span className="text-[#69717A] block">Email</span><strong>{activeLead.email}</strong></div>
              <div><span className="text-[#69717A] block">Phone</span><strong>{activeLead.phone}</strong></div>
              <div><span className="text-[#69717A] block">Type</span><strong className="capitalize">{activeLead.enquiryType}</strong></div>
              <div><span className="text-[#69717A] block">Source Page</span><strong>{activeLead.sourcePage ?? "-"}</strong></div>
            </div>
            {activeLead.message && (
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#69717A] mb-1">Message</div>
                <p className="p-3 rounded-xl bg-[#FAFAF9] border border-black/10 whitespace-pre-wrap">{activeLead.message}</p>
              </div>
            )}
            <div className="space-y-2">
              <Field label="Add Internal Note">
                <Textarea rows={2} value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Log follow-up call or advisor update..." />
              </Field>
              <Button size="sm" onClick={() => void addNote()}>Save Note</Button>
            </div>
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#69717A]">Notes History</div>
              {(activeLead.notes ?? []).length === 0 ? (
                <p className="text-[#69717A]">No notes yet.</p>
              ) : (
                (activeLead.notes ?? []).map((n: any) => (
                  <div key={n.id} className="p-3 rounded-xl border border-black/10 bg-white">
                    <div className="text-[#1D2025]">{n.note}</div>
                    <div className="text-[10px] text-[#69717A] mt-1">
                      {n.user?.name ?? "System"} · {new Date(n.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
