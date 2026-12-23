import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { apiRequest } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { Badge, Button, Card, EmptyState, Field, Input, LoadingState, Modal, PageHeader, Textarea } from "../components/ui";

type Tab = "services" | "careers" | "testimonials" | "faqs" | "settings";

export default function SiteContentPage() {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("services");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<any>({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<any[]>(`/api/admin/${tab}`);
      setItems(res.data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [tab, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const openAdd = () => {
    if (tab === "services") setForm({ title: "", shortDesc: "", description: "", ctaText: "Learn More", ctaLink: "/contact" });
    if (tab === "careers") setForm({ title: "", department: "Sales", location: "Dubai", type: "Full-Time", description: "" });
    if (tab === "testimonials") setForm({ name: "", country: "", propertyType: "", text: "", rating: 5 });
    if (tab === "faqs") setForm({ category: "general", question: "", answer: "" });
    if (tab === "settings") setForm({ key: "", group: "general", value: "" });
    setModalOpen(true);
  };

  const save = async () => {
    try {
      if (tab === "settings") {
        await apiRequest(`/api/admin/settings/${encodeURIComponent(form.key)}`, {
          method: "PUT",
          body: JSON.stringify({ group: form.group, value: form.value }),
        });
      } else {
        await apiRequest(`/api/admin/${tab}`, { method: "POST", body: JSON.stringify(form) });
      }
      toast.success("Saved successfully.");
      setModalOpen(false);
      void load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Site Content & Settings"
        subtitle="Manage services, open career roles, testimonials, FAQs, and global website settings."
        actions={
          <Button onClick={openAdd}>
            <Plus className="w-3.5 h-3.5" /> Add {tab === "settings" ? "Setting" : tab.slice(0, -1)}
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {(["services", "careers", "testimonials", "faqs", "settings"] as Tab[]).map((t) => (
          <Button key={t} variant={tab === t ? "primary" : "secondary"} className="capitalize" onClick={() => setTab(t)}>
            {t}
          </Button>
        ))}
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState title={`No ${tab} configured yet`} />
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
              <tr>
                <th className="px-5 py-3">Item</th>
                <th className="px-5 py-3">Details</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-3 font-semibold text-[#1D2025]">
                    {item.title ?? item.name ?? item.question ?? item.key}
                  </td>
                  <td className="px-5 py-3 text-[#69717A] max-w-md truncate">
                    {tab === "settings"
                      ? String(typeof item.value === "string" ? item.value : JSON.stringify(item.value))
                      : item.shortDesc ?? item.department ?? item.propertyType ?? item.answer ?? ""}
                  </td>
                  <td className="px-5 py-3">
                    {tab === "settings" ? (
                      <Badge tone="navy">{item.group}</Badge>
                    ) : (
                      <Badge tone={item.isActive ? "success" : "neutral"}>{item.isActive ? "Active" : "Inactive"}</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Modal open={modalOpen} title={`Add ${tab}`} onClose={() => setModalOpen(false)} footer={<><Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={() => void save()}>Save</Button></>}>
        <div className="space-y-4">
          {tab === "services" && (
            <>
              <Field label="Title" required><Input value={form.title ?? ""} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
              <Field label="Short Description"><Input value={form.shortDesc ?? ""} onChange={(e) => setForm({ ...form, shortDesc: e.target.value })} /></Field>
              <Field label="Full Description"><Textarea rows={3} value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
            </>
          )}
          {tab === "careers" && (
            <>
              <Field label="Role Title" required><Input value={form.title ?? ""} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
              <Field label="Department"><Input value={form.department ?? ""} onChange={(e) => setForm({ ...form, department: e.target.value })} /></Field>
              <Field label="Location"><Input value={form.location ?? ""} onChange={(e) => setForm({ ...form, location: e.target.value })} /></Field>
              <Field label="Description"><Textarea rows={3} value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
            </>
          )}
          {tab === "testimonials" && (
            <>
              <Field label="Client Name" required><Input value={form.name ?? ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Country"><Input value={form.country ?? ""} onChange={(e) => setForm({ ...form, country: e.target.value })} /></Field>
              <Field label="Property Type"><Input value={form.propertyType ?? ""} onChange={(e) => setForm({ ...form, propertyType: e.target.value })} /></Field>
              <Field label="Quote" required><Textarea rows={3} value={form.text ?? ""} onChange={(e) => setForm({ ...form, text: e.target.value })} /></Field>
            </>
          )}
          {tab === "faqs" && (
            <>
              <Field label="Category"><Input value={form.category ?? "general"} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
              <Field label="Question" required><Input value={form.question ?? ""} onChange={(e) => setForm({ ...form, question: e.target.value })} /></Field>
              <Field label="Answer" required><Textarea rows={3} value={form.answer ?? ""} onChange={(e) => setForm({ ...form, answer: e.target.value })} /></Field>
            </>
          )}
          {tab === "settings" && (
            <>
              <Field label="Key" required><Input placeholder="e.g. company_whatsapp" value={form.key ?? ""} onChange={(e) => setForm({ ...form, key: e.target.value })} /></Field>
              <Field label="Group"><Input value={form.group ?? "general"} onChange={(e) => setForm({ ...form, group: e.target.value })} /></Field>
              <Field label="Value" required><Input value={form.value ?? ""} onChange={(e) => setForm({ ...form, value: e.target.value })} /></Field>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
