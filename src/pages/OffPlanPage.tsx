import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import { apiRequest, type ApiPagination } from "../lib/api";
import { useToast } from "../context/ToastContext";
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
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

const EMPTY_FORM = {
  name: "",
  referenceNo: "",
  projectStatus: "launching",
  constructionStatus: "",
  handoverDate: "",
  startingPrice: "",
  paymentPlanSummary: "",
  downPayment: "",
  community: "",
  locationText: "",
  coverImage: "",
  unitTypesText: "",
  description: "",
  customDescription: "",
  seoTitle: "",
  seoDescription: "",
  isFeatured: false,
  showOnHomepage: false,
  isActive: true,
};

export default function OffPlanPage() {
  const toast = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [pagination, setPagination] = useState<ApiPagination>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<any[]>("/api/admin/offplan", {
        params: { page, limit: 15, search: search || undefined, status: statusFilter || undefined },
      });
      setItems(res.data);
      setPagination(res.pagination);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setForm({
      name: item.name ?? "",
      referenceNo: item.referenceNo ?? "",
      projectStatus: item.projectStatus ?? "launching",
      constructionStatus: item.constructionStatus ?? "",
      handoverDate: item.handoverDate ?? "",
      startingPrice: item.startingPrice ? String(item.startingPrice) : "",
      paymentPlanSummary: item.paymentPlanSummary ?? "",
      downPayment: item.downPayment ?? "",
      community: item.community ?? "",
      locationText: item.locationText ?? "",
      coverImage: item.coverImage ?? "",
      unitTypesText: Array.isArray(item.unitTypes) ? item.unitTypes.join(", ") : "",
      description: item.description ?? "",
      customDescription: item.customDescription ?? "",
      seoTitle: item.seoTitle ?? "",
      seoDescription: item.seoDescription ?? "",
      isFeatured: Boolean(item.isFeatured),
      showOnHomepage: Boolean(item.showOnHomepage),
      isActive: Boolean(item.isActive),
    });
    setModalOpen(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      const { unitTypesText, ...rest } = form;
      const payload = {
        ...rest,
        startingPrice: form.startingPrice ? Number(form.startingPrice) : null,
        unitTypes: unitTypesText
          ? unitTypesText.split(",").map((s: string) => s.trim()).filter(Boolean)
          : [],
      };
      if (editing) {
        await apiRequest(`/api/admin/offplan/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Off-plan project updated.");
      } else {
        await apiRequest("/api/admin/offplan", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Off-plan project created.");
      }
      setModalOpen(false);
      void load();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const syncSingle = async (item: any) => {
    try {
      await apiRequest(`/api/admin/offplan/${item.id}/sync`, { method: "POST" });
      toast.success(`Triggered sync for ${item.externalId}`);
      void load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/api/admin/offplan/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Off-plan project removed.");
      setDeleteTarget(null);
      void load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Off-Plan Projects"
        subtitle="Dedicated management for new launches, payment plans, handover dates, and PropertyAster off-plan sync."
        actions={
          <Button onClick={openCreate}>
            <Plus className="w-3.5 h-3.5" /> Add Project
          </Button>
        }
      />

      <Card className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-[#69717A] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search project name or community..."
            value={search}
            onChange={(e) => { setPage(1); setSearch(e.target.value); }}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onChange={(e) => { setPage(1); setStatusFilter(e.target.value); }}>
          <option value="">All Statuses</option>
          <option value="launching">Launching</option>
          <option value="under_construction">Under Construction</option>
          <option value="ready_soon">Ready Soon</option>
          <option value="completed">Completed</option>
          <option value="sold_out">Sold Out</option>
          <option value="unavailable">Unavailable</option>
        </Select>
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState
            title="No off-plan projects found"
            description="Add a new launch manually or sync from the Off-Plan PropertyAster API."
            action={<Button onClick={openCreate}><Plus className="w-3.5 h-3.5" /> Add Project</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
                <tr>
                  <th className="px-5 py-3">Project</th>
                  <th className="px-5 py-3">Source</th>
                  <th className="px-5 py-3">Starting Price</th>
                  <th className="px-5 py-3">Payment Plan</th>
                  <th className="px-5 py-3">Handover</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAFAF9]/60">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-[#1D2025]">{item.name}</div>
                      <div className="text-[11px] text-[#69717A]">
                        {item.developer?.name ?? "No developer"} · {item.community ?? "-"}
                        {item.genieMapId ? ` · ID #${item.genieMapId}` : ""}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={item.source === "propertyaster" ? "navy" : "neutral"}>
                        {item.source ?? "manual"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 font-semibold text-[#071D3A]">
                      {item.startingPrice ? `${item.currency} ${Number(item.startingPrice).toLocaleString()}` : "-"}
                    </td>
                    <td className="px-5 py-3 text-[#69717A]">{item.paymentPlanSummary ?? "-"}</td>
                    <td className="px-5 py-3">{item.handoverDate ?? "-"}</td>
                    <td className="px-5 py-3">
                      <Badge tone={item.projectStatus === "launching" ? "burgundy" : item.projectStatus === "sold_out" ? "danger" : "navy"}>
                        {String(item.projectStatus).replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {item.externalId && (
                          <Button variant="ghost" size="sm" onClick={() => void syncSingle(item)}>
                            <RefreshCw className="w-3.5 h-3.5" />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => openEdit(item)}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDeleteTarget(item)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <PaginationBar pagination={pagination} onPageChange={setPage} />
      </Card>

      <Modal
        open={modalOpen}
        title={editing ? "Edit Off-Plan Project" : "Create Off-Plan Project"}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={() => void save()} disabled={saving}>{saving ? "Saving..." : "Save Project"}</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Field label="Project Name" required>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
          </div>
          <Field label="Status">
            <Select value={form.projectStatus} onChange={(e) => setForm({ ...form, projectStatus: e.target.value })}>
              {["launching", "under_construction", "ready_soon", "completed", "sold_out", "inactive"].map((s) => (
                <option key={s} value={s}>{s.replace("_", " ")}</option>
              ))}
            </Select>
          </Field>
          <Field label="Handover Date">
            <Input placeholder="e.g. Q4 2028" value={form.handoverDate} onChange={(e) => setForm({ ...form, handoverDate: e.target.value })} />
          </Field>
          <Field label="Starting Price (AED)">
            <Input type="number" value={form.startingPrice} onChange={(e) => setForm({ ...form, startingPrice: e.target.value })} />
          </Field>
          <Field label="Payment Plan Summary">
            <Input placeholder="e.g. 70/30 Post-Handover" value={form.paymentPlanSummary} onChange={(e) => setForm({ ...form, paymentPlanSummary: e.target.value })} />
          </Field>
          <Field label="Down Payment">
            <Input placeholder="e.g. 10%" value={form.downPayment} onChange={(e) => setForm({ ...form, downPayment: e.target.value })} />
          </Field>
          <Field label="Community">
            <Input value={form.community} onChange={(e) => setForm({ ...form, community: e.target.value })} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Unit Types (comma-separated)">
              <Input placeholder="1 Bed, 2 Bed, Penthouse" value={form.unitTypesText} onChange={(e) => setForm({ ...form, unitTypesText: e.target.value })} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Cover Image URL">
              <Input value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="CMS Override Description" hint="Protected from API sync overwrites.">
              <Textarea rows={3} value={form.customDescription} onChange={(e) => setForm({ ...form, customDescription: e.target.value })} />
            </Field>
          </div>
          <Field label="SEO Title">
            <Input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
          </Field>
          <Field label="SEO Description">
            <Input value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
          </Field>
          <div className="sm:col-span-2 flex flex-wrap gap-5 pt-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.showOnHomepage} onChange={(e) => setForm({ ...form, showOnHomepage: e.target.checked })} /> Show on Homepage
            </label>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Off-Plan Project"
        message={`Soft-delete "${deleteTarget?.name}"?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
