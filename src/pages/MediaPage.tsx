import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, FileText, Trash2, Upload } from "lucide-react";
import { apiRequest, resolveAssetUrl, type ApiPagination } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { Button, Card, EmptyState, LoadingState, PageHeader, PaginationBar } from "../components/ui";

export default function MediaPage() {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<any[]>([]);
  const [pagination, setPagination] = useState<ApiPagination>();
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<any[]>("/api/admin/media", { params: { page, limit: 24 } });
      setItems(res.data);
      setPagination(res.pagination);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleUpload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "general");
      await apiRequest("/api/admin/media/upload", { method: "POST", body: fd });
      toast.success(`Uploaded ${file.name}`);
      void load();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Media Library"
        subtitle="Upload and organize property images, developer logos, agent portraits, and PDF brochures."
        actions={
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              onChange={(e) => void handleUpload(e.target.files?.[0])}
            />
            <Button onClick={() => inputRef.current?.click()} disabled={uploading}>
              <Upload className="w-3.5 h-3.5" /> {uploading ? "Uploading..." : "Upload File"}
            </Button>
          </>
        }
      />

      <Card className="p-5">
        {loading ? (
          <LoadingState />
        ) : items.length === 0 ? (
          <EmptyState title="Media library is empty" description="Upload images or PDF brochures to reuse across properties and blogs." />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {items.map((m) => (
              <div key={m.id} className="rounded-xl border border-black/10 overflow-hidden bg-[#FAFAF9] flex flex-col">
                <div className="aspect-square flex items-center justify-center overflow-hidden bg-slate-100">
                  {m.mediaType === "image" ? (
                    <img src={resolveAssetUrl(m.url)} alt={m.altText ?? m.originalName} className="w-full h-full object-cover" />
                  ) : (
                    <FileText className="w-8 h-8 text-[#071D3A]" />
                  )}
                </div>
                <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="text-[11px] font-medium truncate" title={m.originalName}>{m.originalName}</div>
                  <div className="flex items-center justify-between gap-1">
                    <button
                      onClick={() => { navigator.clipboard.writeText(m.url); toast.success("URL copied."); }}
                      className="text-[10px] inline-flex items-center gap-1 text-[#071D3A] hover:underline cursor-pointer"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                    <button
                      onClick={async () => { await apiRequest(`/api/admin/media/${m.id}`, { method: "DELETE" }); toast.success("Deleted."); void load(); }}
                      className="text-red-600 hover:text-red-800 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <PaginationBar pagination={pagination} onPageChange={setPage} />
      </Card>
    </div>
  );
}
