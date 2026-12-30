import { useRef, useState } from "react";
import { Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import { apiRequest, resolveAssetUrl } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { Button, Input } from "./ui";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const SUPPORTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
]);

interface ImageUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  placeholder?: string;
}

export default function ImageUploadField({
  value,
  onChange,
  folder = "general",
  placeholder = "https://... or upload an image",
}: ImageUploadFieldProps) {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState("");

  const handleFileChange = async (file?: File) => {
    if (!file) return;
    setLocalError("");

    if (!SUPPORTED_MIME_TYPES.has(file.type)) {
      const msg = `Unsupported image format (${file.type || "unknown"}). Allowed: JPG, JPEG, PNG, WEBP, AVIF, GIF, SVG.`;
      setLocalError(msg);
      toast.error(msg);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      const msg = `Image size (${sizeMb} MB) exceeds the 10 MB maximum limit.`;
      setLocalError(msg);
      toast.error(msg);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const res = await apiRequest<{ url: string }>("/api/admin/media/upload", {
        method: "POST",
        body: fd,
      });
      if (res?.data?.url) {
        onChange(res.data.url);
        toast.success(`Uploaded ${file.name}`);
      }
    } catch (err: any) {
      const msg = err?.message || "Image upload failed";
      setLocalError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        {value ? (
          <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-black/10 bg-[#FAFAF9] shrink-0">
            <img
              src={resolveAssetUrl(value)}
              alt="Preview"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => onChange("")}
              title="Remove image"
              className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div className="w-16 h-16 rounded-lg border border-dashed border-black/20 bg-[#FAFAF9] flex items-center justify-center text-[#69717A] shrink-0">
            <ImageIcon className="w-5 h-5" />
          </div>
        )}

        <div className="flex-1 space-y-1.5 min-w-0">
          <div className="flex items-center gap-2">
            <Input
              type="text"
              placeholder={placeholder}
              value={value}
              onChange={(e) => {
                setLocalError("");
                onChange(e.target.value);
              }}
              className="flex-1"
            />
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
              className="hidden"
              onChange={(e) => void handleFileChange(e.target.files?.[0])}
            />
            <Button
              type="button"
              variant="secondary"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="shrink-0"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" /> Upload
                </>
              )}
            </Button>
          </div>
          <p className="text-[11px] text-[#69717A]">
            Supported: JPG, JPEG, PNG, WEBP, AVIF, GIF, SVG · Max size: 10 MB
          </p>
          {localError && <p className="text-[11px] text-red-600 font-medium">{localError}</p>}
        </div>
      </div>
    </div>
  );
}
