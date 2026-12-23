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
  title: "",
  referenceNo: "",
  purpose: "sale",
  status: "active",
  typeLabel: "Apartment",
  price: "",
  currency: "AED",
  bedrooms: "0",
  bathrooms: "0",
  areaSqft: "",
  furnishing: "",
  emirate: "Dubai",
  city: "Dubai",
  community: "",
  buildingName: "",
  locationText: "",
  coverImage: "",
  description: "",
  customDescription: "",
  seoTitle: "",
  seoDescription: "",
  isFeatured: false,
  showOnHomepage: false,
  isActive: true,
};

export default function PropertiesPage() {
  const toast = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [pagination, setPagination] = useState<ApiPagination>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [purposeFilter, setPurposeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<any[]>("/api/admin/properties", {
        params: {
          page,
          limit: 15,
          search: search || undefined,
          purpose: purposeFilter || undefined,
          status: statusFilter || undefined,
          source: sourceFilter || undefined,
        },
      });
      setItems(res.data);
      setPagination(res.pagination);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, purposeFilter, statusFilter, sourceFilter, toast]);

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
      title: item.title ?? "",
      referenceNo: item.referenceNo ?? "",
      purpose: item.purpose ?? "sale",
      status: item.status ?? "active",
      typeLabel: item.typeLabel ?? "Apartment",
      price: String(item.price ?? ""),
      currency: item.currency ?? "AED",
      bedrooms: String(item.bedrooms ?? 0),
      bathrooms: String(item.bathrooms ?? 0),
      areaSqft: item.areaSqft ? String(item.areaSqft) : "",
      furnishing: item.furnishing ?? "",
      emirate: item.emirate ?? "Dubai",
      city: item.city ?? "Dubai",
      community: item.community ?? "",
      buildingName: item.buildingName ?? "",
      locationText: item.locationText ?? "",
      coverImage: item.coverImage ?? "",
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
      const payload = {
        ...form,
        price: Number(form.price || 0),
        bedrooms: Number(form.bedrooms || 0),
        bathrooms: Number(form.bathrooms || 0),
        areaSqft: form.areaSqft ? Number(form.areaSqft) : null,
      };
      if (editing) {
        await apiRequest(`/api/admin/properties/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Property updated.");
      } else {
        await apiRequest("/api/admin/properties", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Property created.");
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
      await apiRequest(`/api/admin/properties/${item.id}/sync`, { method: "POST" });
      toast.success(`Triggered sync for ${item.externalId}`);
      void load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/api/admin/properties/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Property removed.");
      setDeleteTarget(null);
      void load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Secondary Properties"
        subtitle="Manage ready properties for sale and rent (strictly separated from Off-Plan projects)."
        actions={
          <Button onClick={openCreate}>
            <Plus className="w-3.5 h-3.5" /> Add Property
          </Button>
        }
      />

      <Card className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-[#69717A] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search title, ref ID, community..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="pl-9"
          />
        </div>
        <Select value={purposeFilter} onChange={(e) => { setPage(1); setPurposeFilter(e.target.value); }}>
          <option value="">All Purposes</option>
          <option value="sale">Sale</option>
          <option value="rent">Rent</option>
        </Select>
        <Select value={statusFilter} onChange={(e) => { setPage(1); setStatusFilter(e.target.value); }}>
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="sold">Sold</option>
          <option value="rented">Rented</option>
          <option value="unavailable">Unavailable</option>
        </Select>
        <Select value={sourceFilter} onChange={(e) => { setPage(1); setSourceFilter(e.target.value); }}>
          <option value="">All Sources</option>
          <option value="manual">Manual CMS</option>
          <option value="propertyaster">PropertyAster</option>
        </Select>
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState
            title="No secondary properties found"
            description="Create a manual listing or sync from PropertyAster once configured."
            action={<Button onClick={openCreate}><Plus className="w-3.5 h-3.5" /> Add Property</Button>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
                <tr>
                  <th className="px-5 py-3">Property</th>
                  <th className="px-5 py-3">Purpose</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Specs</th>
                  <th className="px-5 py-3">Source</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAFAF9]/60">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-[#1D2025]">{item.title}</div>
                      <div className="text-[11px] text-[#69717A]">
                        {item.community || item.locationText || "-"} · Ref: {item.referenceNo || item.externalId || `#${item.id}`}
                      </div>
                    </td>
                    <td className="px-5 py-3 uppercase font-medium">{item.purpose}</td>
                    <td className="px-5 py-3 font-semibold text-[#071D3A]">
                      {item.currency} {Number(item.price).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-[#69717A]">
                      {item.bedrooms} bd · {item.bathrooms} ba{item.areaSqft ? ` · ${item.areaSqft} sqft` : ""}
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={item.source === "propertyaster" ? "navy" : "neutral"}>{item.source}</Badge>
                    </td>
                    <td className="px-5 py-3">
                      <Badge
                        tone={
                          item.status === "active"
                            ? "success"
                            : item.status === "unavailable"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {item.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {item.externalId && (
                          <Button variant="ghost" size="sm" title="Sync from PropertyAster" onClick={() => void syncSingle(item)}>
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
        title={editing ? "Edit Secondary Property" : "Create Secondary Property"}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={() => void save()} disabled={saving}>{saving ? "Saving..." : "Save Property"}</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Field label="Title" required>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
          </div>
          <Field label="Reference No">
            <Input value={form.referenceNo} onChange={(e) => setForm({ ...form, referenceNo: e.target.value })} />
          </Field>
          <Field label="Property Type">
            <Select value={form.typeLabel} onChange={(e) => setForm({ ...form, typeLabel: e.target.value })}>
              {["Apartment", "Villa", "Penthouse", "Townhouse", "Branded Residence", "Private Estate", "Commercial"].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </Field>
          <Field label="Purpose">
            <Select value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })}>
              <option value="sale">Sale</option>
              <option value="rent">Rent</option>
            </Select>
          </Field>
          <Field label="Status">
            <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {["active", "inactive", "draft", "sold", "rented", "unavailable"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </Field>
          <Field label="Price (AED)" required>
            <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </Field>
          <Field label="Area (Sq.Ft)">
            <Input type="number" value={form.areaSqft} onChange={(e) => setForm({ ...form, areaSqft: e.target.value })} />
          </Field>
          <Field label="Bedrooms">
            <Input type="number" value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} />
          </Field>
          <Field label="Bathrooms">
            <Input type="number" value={form.bathrooms} onChange={(e) => setForm({ ...form, bathrooms: e.target.value })} />
          </Field>
          <Field label="Community">
            <Input value={form.community} onChange={(e) => setForm({ ...form, community: e.target.value })} />
          </Field>
          <Field label="Building Name">
            <Input value={form.buildingName} onChange={(e) => setForm({ ...form, buildingName: e.target.value })} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Cover Image URL">
              <Input value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="CMS Override Description" hint="Protected from PropertyAster sync overwrites.">
              <Textarea rows={3} value={form.customDescription} onChange={(e) => setForm({ ...form, customDescription: e.target.value })} />
            </Field>
          </div>
          <Field label="SEO Title" hint="Never overwritten by sync.">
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
        title="Delete Property"
        message={`Soft-delete "${deleteTarget?.title}"? It will be hidden from the website.`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
