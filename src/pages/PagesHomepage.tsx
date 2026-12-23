import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { apiRequest } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { Badge, Button, Card, EmptyState, Field, Input, LoadingState, Modal, PageHeader, Select, Textarea } from "../components/ui";

export default function PagesHomepage() {
  const toast = useToast();
  const [tab, setTab] = useState<"pages" | "homepage">("pages");
  const [pages, setPages] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({ title: "", slug: "", content: "", sectionsJson: "{}", status: "published", seoTitle: "", seoDescription: "" });

  const [sectionKey, setSectionKey] = useState<string | null>(null);
  const [sectionForm, setSectionForm] = useState<any>({ title: "", contentJson: "{}", isActive: true, sortOrder: 0 });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, sRes] = await Promise.all([
        apiRequest<any[]>("/api/admin/pages"),
        apiRequest<any[]>("/api/admin/homepage"),
      ]);
      setPages(pRes.data);
      setSections(sRes.data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const savePage = async () => {
    try {
      const parsedSections = form.sectionsJson ? JSON.parse(form.sectionsJson) : null;
      const payload = {
        title: form.title,
        slug: form.slug,
        content: form.content,
        sections: parsedSections,
        status: form.status,
        seoTitle: form.seoTitle || null,
        seoDescription: form.seoDescription || null,
      };
      if (editing) {
        await apiRequest(`/api/admin/pages/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
        toast.success("Page updated.");
      } else {
        await apiRequest("/api/admin/pages", { method: "POST", body: JSON.stringify(payload) });
        toast.success("Page created.");
      }
      setModalOpen(false);
      void load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const saveSection = async () => {
    if (!sectionKey) return;
    try {
      await apiRequest(`/api/admin/homepage/${sectionKey}`, {
        method: "PUT",
        body: JSON.stringify({
          title: sectionForm.title,
          content: JSON.parse(sectionForm.contentJson || "{}"),
          isActive: sectionForm.isActive,
          sortOrder: Number(sectionForm.sortOrder || 0),
        }),
      });
      toast.success("Homepage section saved.");
      setSectionKey(null);
      void load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Pages & Homepage"
        subtitle="Manage structured website pages (About, Services, Legal) and homepage sections."
        actions={
          tab === "pages" ? (
            <Button onClick={() => { setEditing(null); setForm({ title: "", slug: "", content: "", sectionsJson: "{}", status: "published", seoTitle: "", seoDescription: "" }); setModalOpen(true); }}>
              <Plus className="w-3.5 h-3.5" /> New Page
            </Button>
          ) : (
            <Button onClick={() => { setSectionKey("hero"); setSectionForm({ title: "Hero Banner", contentJson: JSON.stringify({ heading: "Curated Properties. Considered Advice." }, null, 2), isActive: true, sortOrder: 1 }); }}>
              <Plus className="w-3.5 h-3.5" /> Add / Edit Section
            </Button>
          )
        }
      />

      <div className="flex items-center gap-2">
        <Button variant={tab === "pages" ? "primary" : "secondary"} onClick={() => setTab("pages")}>Website Pages</Button>
        <Button variant={tab === "homepage" ? "primary" : "secondary"} onClick={() => setTab("homepage")}>Homepage Sections</Button>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : tab === "pages" ? (
          pages.length === 0 ? (
            <EmptyState title="No pages configured yet" description="Create About, Contact, Services, Privacy, Terms, or custom pages." />
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
                <tr>
                  <th className="px-5 py-3">Page</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {pages.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3">
                      <div className="font-semibold">{p.title}</div>
                      <div className="text-[11px] text-[#69717A]">/{p.slug}</div>
                    </td>
                    <td className="px-5 py-3"><Badge tone={p.status === "published" ? "success" : "neutral"}>{p.status}</Badge></td>
                    <td className="px-5 py-3 text-right">
                      <Button variant="ghost" size="sm" onClick={() => { setEditing(p); setForm({ title: p.title, slug: p.slug, content: p.content ?? "", sectionsJson: JSON.stringify(p.sections ?? {}, null, 2), status: p.status, seoTitle: p.seoTitle ?? "", seoDescription: p.seoDescription ?? "" }); setModalOpen(true); }}>
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-red-600" onClick={async () => { await apiRequest(`/api/admin/pages/${p.id}`, { method: "DELETE" }); void load(); }}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        ) : sections.length === 0 ? (
          <EmptyState title="No homepage sections configured yet" description="Use Add / Edit Section to define hero, stats, and promotional blocks." />
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
              <tr>
                <th className="px-5 py-3">Key</th>
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {sections.map((s) => (
                <tr key={s.id}>
                  <td className="px-5 py-3 font-mono text-[11px]">{s.key}</td>
                  <td className="px-5 py-3 font-semibold">{s.title}</td>
                  <td className="px-5 py-3"><Badge tone={s.isActive ? "success" : "neutral"}>{s.isActive ? "Active" : "Hidden"}</Badge></td>
                  <td className="px-5 py-3 text-right">
                    <Button variant="ghost" size="sm" onClick={() => { setSectionKey(s.key); setSectionForm({ title: s.title, contentJson: JSON.stringify(s.content ?? {}, null, 2), isActive: s.isActive, sortOrder: s.sortOrder }); }}>
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Modal open={modalOpen} title={editing ? "Edit Page" : "Create Page"} onClose={() => setModalOpen(false)} footer={<><Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={() => void savePage()}>Save Page</Button></>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Title" required><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Slug" required><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></Field>
          <Field label="Status">
            <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </Select>
          </Field>
          <Field label="SEO Title"><Input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} /></Field>
          <div className="sm:col-span-2"><Field label="SEO Description"><Input value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} /></Field></div>
          <div className="sm:col-span-2"><Field label="Body Content"><Textarea rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></Field></div>
          <div className="sm:col-span-2"><Field label="Structured Sections (JSON)"><Textarea rows={5} className="font-mono" value={form.sectionsJson} onChange={(e) => setForm({ ...form, sectionsJson: e.target.value })} /></Field></div>
        </div>
      </Modal>

      <Modal open={Boolean(sectionKey)} title={`Homepage Section: ${sectionKey ?? ""}`} onClose={() => setSectionKey(null)} footer={<><Button variant="secondary" onClick={() => setSectionKey(null)}>Cancel</Button><Button onClick={() => void saveSection()}>Save Section</Button></>}>
        <div className="space-y-4">
          <Field label="Section Key" required><Input value={sectionKey ?? ""} onChange={(e) => setSectionKey(e.target.value)} /></Field>
          <Field label="Title" required><Input value={sectionForm.title} onChange={(e) => setSectionForm({ ...sectionForm, title: e.target.value })} /></Field>
          <Field label="Sort Order"><Input type="number" value={sectionForm.sortOrder} onChange={(e) => setSectionForm({ ...sectionForm, sortOrder: e.target.value })} /></Field>
          <Field label="Content (JSON)"><Textarea rows={8} className="font-mono" value={sectionForm.contentJson} onChange={(e) => setSectionForm({ ...sectionForm, contentJson: e.target.value })} /></Field>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={sectionForm.isActive} onChange={(e) => setSectionForm({ ...sectionForm, isActive: e.target.checked })} /> Active</label>
        </div>
      </Modal>
    </div>
  );
}
