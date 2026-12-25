"use client";

import { useState } from "react";
import { fetchWithAuth } from "@/services/api";

export default function ImageUpload({ label, name, value, onChange }: { label: string; name?: string; value?: string; onChange?: (url: string) => void }) {
  const [localUrl, setLocalUrl] = useState(value ?? "");
  const [status, setStatus] = useState("");
  // When a parent controls the upload, preview the parent's saved value.
  // This prevents a local-only preview from hiding a missing form-state update.
  const previewUrl = onChange ? value : localUrl;

  const upload = async (file?: File) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return setStatus("Choose an image under 2 MB.");
    setStatus("Uploading...");
    try {
      const { data } = await fetchWithAuth("/uploads", { method: "POST", headers: { "Content-Type": file.type }, body: file });
      setLocalUrl(data.url);
      onChange?.(data.url);
      setStatus("");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Upload failed");
    }
  };

  return (
    <label className="block space-y-1 text-sm">
      <span>{label}</span>
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => upload(e.target.files?.[0])} className="block w-full" />
      {name && <input type="hidden" name={name} value={previewUrl ?? ""} />}
      {status && <span className="block text-slate-500">{status}</span>}
      {previewUrl && <img src={previewUrl} alt={label} className="h-24 rounded-xl object-cover" />}
    </label>
  );
}
