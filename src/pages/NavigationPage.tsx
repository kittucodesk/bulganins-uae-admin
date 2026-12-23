import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { apiRequest } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { Badge, Button, Card, EmptyState, Field, Input, LoadingState, Modal, PageHeader, Select } from "../components/ui";

const LOCATIONS = [
  "header",
  "footer_properties",
  "footer_communities",
  "footer_services",
  "footer_company",
  "footer_legal",
];

export default function NavigationPage() {
  const toast = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [locationFilter, setLocationFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ location: "header", label: "", href: "/", tag: "", sortOrder: 0, isActive: true });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<any[]>("/api/admin/navigation", { params: { location: locationFilter || undefined } });
      setItems(res.data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [locationFilter, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    try {
      const payload = { ...form, tag: form.tag || null, sortOrder: Number(form.sortOrder || 0) };
      if (editing) {
        await apiRequest(`/api/admin/navigation/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
        toast.success("Navigation link updated.");
      } else {
        await apiRequest("/api/admin/navigation", { method: "POST", body: JSON.stringify(payload) });
        toast.success("Navigation link added.");
      }
      setModalOpen(false);
      void load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Navigation & Footer"
        subtitle="Manage header menus, dropdown links, and footer columns."
        actions={
          <Button onClick={() => { setEditing(null); setForm({ location: "header", label: "", href: "/", tag: "", sortOrder: 0, isActive: true }); setModalOpen(true); }}>
            <Plus className="w-3.5 h-3.5" /> Add Link
          </Button>
        }
      />

      <Card className="p-4 max-w-xs">
        <Select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}>
          <option value="">All Locations</option>
          {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
        </Select>
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState title="No navigation links yet" />
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
              <tr>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Label</th>
                <th className="px-5 py-3">URL</th>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-3 font-mono text-[11px]">{item.location}</td>
                  <td className="px-5 py-3 font-semibold">{item.label}</td>
                  <td className="px-5 py-3 text-[#69717A]">{item.href}</td>
                  <td className="px-5 py-3">{item.sortOrder}</td>
                  <td className="px-5 py-3"><Badge tone={item.isActive ? "success" : "neutral"}>{item.isActive ? "Active" : "Hidden"}</Badge></td>
                  <td className="px-5 py-3 text-right">
                    <Button variant="ghost" size="sm" onClick={() => { setEditing(item); setForm({ location: item.location, label: item.label, href: item.href, tag: item.tag ?? "", sortOrder: item.sortOrder, isActive: item.isActive }); setModalOpen(true); }}><Edit2 className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="sm" className="text-red-600" onClick={async () => { await apiRequest(`/api/admin/navigation/${item.id}`, { method: "DELETE" }); void load(); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Modal open={modalOpen} title={editing ? "Edit Link" : "Add Navigation Link"} onClose={() => setModalOpen(false)} footer={<><Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={() => void save()}>Save Link</Button></>}>
        <div className="space-y-4">
          <Field label="Location">
            <Select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}>
              {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
            </Select>
          </Field>
          <Field label="Label" required><Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} /></Field>
          <Field label="Href / URL" required><Input value={form.href} onChange={(e) => setForm({ ...form, href: e.target.value })} /></Field>
          <Field label="Tag (optional)"><Input value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} /></Field>
          <Field label="Sort Order"><Input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} /></Field>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active</label>
        </div>
      </Modal>
    </div>
  );
}
