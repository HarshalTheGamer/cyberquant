"use client";

import { useRef, useState } from "react";
import { Upload, PlayCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { TagBadge } from "../ui/Badges";
import type { DocumentRecord } from "../../server/data/types";

const STATUS_TONE: Record<string, "neutral" | "accent" | "violet" | "warning" | "success"> = {
  UPLOADED: "neutral",
  CLASSIFIED: "accent",
  PARSED: "accent",
  CHUNKED: "accent",
  EMBEDDED: "accent",
  EXTRACTED: "violet",
  RESOLVED: "violet",
  REVIEWED: "warning",
  COMMITTED: "success",
};

export function DocumentsManager({ initialDocuments }: { initialDocuments: DocumentRecord[] }) {
  const [documents, setDocuments] = useState(initialDocuments);
  const [busyId, setBusyId] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    const filenames = Array.from(files).map((f) => f.name);
    try {
      const res = await fetch("/api/admin/documents/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filenames }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setDocuments((prev) => [...data.documents, ...prev]);
      toast.success(filenames.length > 1 ? `${filenames.length} documents uploaded` : `"${filenames[0]}" uploaded`);
    } catch {
      toast.error("Upload failed. Please try again.");
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function handleIngest(documentId: string) {
    setBusyId(documentId);
    try {
      const ingestRes = await fetch("/api/admin/documents/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId }),
      });
      if (!ingestRes.ok) throw new Error();
      const res = await fetch("/api/admin/documents");
      const data = await res.json();
      setDocuments(data.documents);
      toast.success(`${documentId} ingested`, { description: "Entities and relationships extracted." });
    } catch {
      toast.error("Ingestion failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleCommit(documentId: string) {
    setBusyId(documentId);
    try {
      const commitRes = await fetch("/api/admin/documents/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId }),
      });
      if (!commitRes.ok) throw new Error();
      const res = await fetch("/api/admin/documents");
      const data = await res.json();
      setDocuments(data.documents);
      toast.success(`${documentId} committed to knowledge graph`);
    } catch {
      toast.error("Commit failed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <label className="card flex cursor-pointer flex-col items-center gap-2 border-dashed p-8 text-center hover:border-accent">
        <Upload size={22} className="text-accent" />
        <span className="text-sm font-medium text-textPrimary">Drop organization documents here, or click to browse</span>
        <span className="text-xs text-textSecondary">PDF, DOCX, XLSX, CSV — annual reports, BIA, architecture diagrams, policies…</span>
        <input ref={fileInput} type="file" multiple className="hidden" onChange={(e) => handleUpload(e.target.files)} />
      </label>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-textSecondary">
            <tr>
              <th className="px-4 py-3">Document</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Uploaded</th>
              <th className="px-4 py-3">Chunks</th>
              <th className="px-4 py-3">Entities</th>
              <th className="px-4 py-3">Relationships</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {documents.map((d) => (
              <tr key={d.documentId} className="border-b border-border/60 last:border-0">
                <td className="px-4 py-3 font-medium text-textPrimary">{d.filename}</td>
                <td className="px-4 py-3 text-textSecondary">{d.documentType.replace(/_/g, " ")}</td>
                <td className="px-4 py-3 text-textSecondary">{new Date(d.uploadedAt).toLocaleDateString("en-IN")}</td>
                <td className="px-4 py-3 text-textSecondary">{d.chunks || "—"}</td>
                <td className="px-4 py-3 text-textSecondary">{d.entitiesExtracted || "—"}</td>
                <td className="px-4 py-3 text-textSecondary">{d.relationshipsExtracted || "—"}</td>
                <td className="px-4 py-3">
                  <TagBadge tone={STATUS_TONE[d.status] ?? "neutral"}>{d.status}</TagBadge>
                </td>
                <td className="px-4 py-3">
                  {d.status === "UPLOADED" && (
                    <button onClick={() => handleIngest(d.documentId)} disabled={busyId === d.documentId} className="flex items-center gap-1 text-xs font-medium text-accent hover:underline disabled:opacity-50">
                      <PlayCircle size={13} /> {busyId === d.documentId ? "Processing…" : "Ingest"}
                    </button>
                  )}
                  {d.status === "REVIEWED" && (
                    <button onClick={() => handleCommit(d.documentId)} disabled={busyId === d.documentId} className="flex items-center gap-1 text-xs font-medium text-success hover:underline disabled:opacity-50">
                      <CheckCircle2 size={13} /> {busyId === d.documentId ? "Committing…" : "Commit"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
