import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Search, Trash2 } from "lucide-react";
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
} from "./ui";
import ImageUploadField from "./ImageUploadField";

export interface FieldConfig {
  key: string;
  label: string;
  type: "text" | "email" | "number" | "textarea" | "select" | "checkbox" | "csv" | "image";
  required?: boolean;
  fullWidth?: boolean;
  placeholder?: string;
  hint?: string;
  uploadFolder?: string;
  options?: { label: string; value: string }[];
  defaultValue?: any;
}

export interface ColumnConfig {
  label: string;
  render: (item: any) => React.ReactNode;
}

export default function EntityCrudPage({
  title,
  subtitle,
  endpoint,
  searchEnabled = true,
  fields,
  columns,
  singularLabel,
  paginated = true,
}: {
  title: string;
  subtitle: string;
  endpoint: string;
  searchEnabled?: boolean;
  fields: FieldConfig[];
  columns: ColumnConfig[];
  singularLabel: string;
  paginated?: boolean;
}) {
  const toast = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [pagination, setPagination] = useState<ApiPagination>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  const buildEmpty = () => {
    const empty: Record<string, any> = {};
    for (const f of fields) {
      empty[f.key] = f.defaultValue ?? (f.type === "checkbox" ? false : "");
    }
    return empty;
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<any[]>(endpoint, {
        params: paginated ? { page, limit: 15, search: search || undefined } : undefined,
      });
      setItems(Array.isArray(res.data) ? res.data : []);
      setPagination(res.pagination);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [endpoint, page, search, paginated, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(buildEmpty());
    setModalOpen(true);
  };

  const openEdit = (item: any) => {
    setEditing(item);
    const next: Record<string, any> = {};
    for (const f of fields) {
      const v = item[f.key];
      if (f.type === "csv") next[f.key] = Array.isArray(v) ? v.join(", ") : "";
      else if (f.type === "checkbox") next[f.key] = Boolean(v);
      else next[f.key] = v ?? "";
    }
    setForm(next);
    setModalOpen(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      const payload: Record<string, any> = {};
      for (const f of fields) {
        const v = form[f.key];
        if (f.type === "number") payload[f.key] = v === "" ? null : Number(v);
        else if (f.type === "csv")
          payload[f.key] = String(v ?? "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        else if (f.type === "checkbox") payload[f.key] = Boolean(v);
        else payload[f.key] = v === "" ? null : v;
      }

      if (editing) {
        await apiRequest(`${endpoint}/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
        toast.success(`${singularLabel} updated.`);
      } else {
        await apiRequest(endpoint, { method: "POST", body: JSON.stringify(payload) });
        toast.success(`${singularLabel} created.`);
      }
      setModalOpen(false);
      void load();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`${endpoint}/${deleteTarget.id}`, { method: "DELETE" });
      toast.success(`${singularLabel} deleted.`);
      setDeleteTarget(null);
      void load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <Button onClick={openCreate}>
            <Plus className="w-3.5 h-3.5" /> Add {singularLabel}
          </Button>
        }
      />

      {searchEnabled && (
        <Card className="p-4 max-w-md">
          <div className="relative">
            <Search className="w-4 h-4 text-[#69717A] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder={`Search ${title.toLowerCase()}...`}
              value={search}
              onChange={(e) => { setPage(1); setSearch(e.target.value); }}
              className="pl-9"
            />
          </div>
        </Card>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState
            title={`No ${title.toLowerCase()} yet`}
            action={
              <Button onClick={openCreate}>
                <Plus className="w-3.5 h-3.5" /> Add {singularLabel}
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
                <tr>
                  {columns.map((c) => (
                    <th key={c.label} className="px-5 py-3">{c.label}</th>
                  ))}
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAFAF9]/60">
                    {columns.map((c) => (
                      <td key={c.label} className="px-5 py-3">{c.render(item)}</td>
                    ))}
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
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
        {paginated && <PaginationBar pagination={pagination} onPageChange={setPage} />}
      </Card>

      <Modal
        open={modalOpen}
        title={editing ? `Edit ${singularLabel}` : `Create ${singularLabel}`}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={() => void save()} disabled={saving}>{saving ? "Saving..." : `Save ${singularLabel}`}</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fields.map((f) => {
            if (f.type === "checkbox") {
              return (
                <label key={f.key} className="flex items-center gap-2 text-xs cursor-pointer pt-2">
                  <input
                    type="checkbox"
                    checked={Boolean(form[f.key])}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })}
                  />
                  <span>{f.label}</span>
                </label>
              );
            }
            return (
              <div key={f.key} className={f.fullWidth ? "sm:col-span-2" : ""}>
                <Field label={f.label} required={f.required} hint={f.hint}>
                  {f.type === "textarea" ? (
                    <Textarea
                      rows={3}
                      placeholder={f.placeholder}
                      value={form[f.key] ?? ""}
                      onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    />
                  ) : f.type === "select" ? (
                    <Select
                      value={form[f.key] ?? ""}
                      onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    >
                      {(f.options ?? []).map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </Select>
                  ) : f.type === "image" ? (
                    <ImageUploadField
                      value={form[f.key] ?? ""}
                      onChange={(url) => setForm({ ...form, [f.key]: url })}
                      folder={f.uploadFolder ?? "general"}
                      placeholder={f.placeholder}
                    />
                  ) : (
                    <Input
                      type={f.type === "csv" ? "text" : f.type}
                      placeholder={f.placeholder}
                      value={form[f.key] ?? ""}
                      onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    />
                  )}
                </Field>
              </div>
            );
          })}
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${singularLabel}`}
        message={`Are you sure you want to remove this ${singularLabel.toLowerCase()}?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export { Badge };
