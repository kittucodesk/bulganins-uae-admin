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
} from "../components/ui";
import ImageUploadField from "../components/ImageUploadField";

const EMPTY_BLOG = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  featuredImage: "",
  authorName: "",
  authorRole: "",
  readTime: "6 min read",
  status: "draft",
  isFeatured: false,
  tagNamesText: "",
  seoTitle: "",
  seoDescription: "",
  canonicalUrl: "",
};

export default function BlogsPage() {
  const toast = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [pagination, setPagination] = useState<ApiPagination>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(EMPTY_BLOG);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<any[]>("/api/admin/blogs", {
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
    setForm(EMPTY_BLOG);
    setModalOpen(true);
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setForm({
      title: item.title ?? "",
      slug: item.slug ?? "",
      excerpt: item.excerpt ?? "",
      content: item.content ?? "",
      featuredImage: item.featuredImage ?? "",
      authorName: item.authorName ?? "",
      authorRole: item.authorRole ?? "",
      readTime: item.readTime ?? "",
      status: item.status ?? "draft",
      isFeatured: Boolean(item.isFeatured),
      tagNamesText: (item.tags ?? []).map((t: any) => t.tag?.name).filter(Boolean).join(", "),
      seoTitle: item.seoTitle ?? "",
      seoDescription: item.seoDescription ?? "",
      canonicalUrl: item.canonicalUrl ?? "",
    });
    setModalOpen(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      const { tagNamesText, ...rest } = form;
      const payload = {
        ...rest,
        slug: rest.slug || undefined,
        tagNames: tagNamesText
          ? tagNamesText.split(",").map((s: string) => s.trim()).filter(Boolean)
          : [],
      };
      if (editing) {
        await apiRequest(`/api/admin/blogs/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
        toast.success("Article updated.");
      } else {
        await apiRequest("/api/admin/blogs", { method: "POST", body: JSON.stringify(payload) });
        toast.success("Article created.");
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
      await apiRequest(`/api/admin/blogs/${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Article deleted.");
      setDeleteTarget(null);
      void load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Blogs & Market Intelligence"
        subtitle="Publish SEO-friendly articles, market reports, and investment guides."
        actions={
          <Button onClick={openCreate}>
            <Plus className="w-3.5 h-3.5" /> New Article
          </Button>
        }
      />

      <Card className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-[#69717A] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input placeholder="Search article title..." value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} className="pl-9" />
        </div>
        <Select value={statusFilter} onChange={(e) => { setPage(1); setStatusFilter(e.target.value); }}>
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
          <option value="archived">Archived</option>
        </Select>
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState title="No articles yet" action={<Button onClick={openCreate}><Plus className="w-3.5 h-3.5" /> Write First Article</Button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFAF9] text-[10px] uppercase tracking-wider text-[#69717A] border-b border-black/10">
                <tr>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Author</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Published</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {items.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FAFAF9]/60">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-[#1D2025]">{b.title}</div>
                      <div className="text-[11px] text-[#69717A]">/{b.slug}</div>
                    </td>
                    <td className="px-5 py-3 text-[#69717A]">{b.authorName ?? b.author?.name ?? "-"}</td>
                    <td className="px-5 py-3">
                      <Badge tone={b.status === "published" ? "success" : b.status === "draft" ? "neutral" : "warning"}>
                        {b.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-[#69717A]">{b.publishedAt ? new Date(b.publishedAt).toLocaleDateString() : "-"}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(b)}><Edit2 className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setDeleteTarget(b)}><Trash2 className="w-3.5 h-3.5" /></Button>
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
        title={editing ? "Edit Article" : "New Blog Article"}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-4xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={() => void save()} disabled={saving}>{saving ? "Saving..." : "Save Article"}</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Field label="Title" required><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          </div>
          <Field label="Slug"><Input placeholder="auto-generated if blank" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></Field>
          <Field label="Status">
            <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="scheduled">Scheduled</option>
              <option value="archived">Archived</option>
            </Select>
          </Field>
          <Field label="Author Name"><Input value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} /></Field>
          <Field label="Author Role"><Input value={form.authorRole} onChange={(e) => setForm({ ...form, authorRole: e.target.value })} /></Field>
          <div className="sm:col-span-2">
            <Field label="Featured Image">
              <ImageUploadField
                value={form.featuredImage}
                onChange={(url) => setForm({ ...form, featuredImage: url })}
                folder="blogs"
              />
            </Field>
          </div>
          <Field label="Read Time"><Input placeholder="6 min read" value={form.readTime} onChange={(e) => setForm({ ...form, readTime: e.target.value })} /></Field>
          <div className="sm:col-span-2">
            <Field label="Excerpt"><Textarea rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} /></Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Content (HTML / Markdown)" required><Textarea rows={8} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Tags (comma-separated)"><Input value={form.tagNamesText} onChange={(e) => setForm({ ...form, tagNamesText: e.target.value })} /></Field>
          </div>
          <Field label="SEO Title"><Input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} /></Field>
          <Field label="SEO Description"><Input value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} /></Field>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured Article
          </label>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Article"
        message={`Soft-delete "${deleteTarget?.title}"?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
