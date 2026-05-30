"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { Upload, X, CheckCircle, ImageIcon } from "lucide-react";
import { photosApi } from "@/lib/api";
import { useEventSocket } from "@/hooks/useSocket";

interface Props {
  eventId: string;
  onUploaded: () => void;
}

interface FileItem {
  file: File;
  preview: string;
  status: "pending" | "uploading" | "done" | "error";
}

export default function PhotoUploader({ eventId, onUploaded }: Props) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [socketProgress, setSocketProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [uploadDone, setUploadDone] = useState(false);

  useEventSocket(eventId, {
    onUploadProgress: (data) => setSocketProgress(data.percentage),
    onUploadComplete: () => { onUploaded(); },
  });

  const onDrop = useCallback((accepted: File[]) => {
    const newFiles = accepted.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      status: "pending" as const,
    }));
    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    maxFiles: 100,
  });

  const removeFile = (index: number) => {
    setFiles(prev => {
      const next = [...prev];
      URL.revokeObjectURL(next[index].preview);
      next.splice(index, 1);
      return next;
    });
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setUploading(true);
    setUploadProgress(0);
    setUploadError("");
    setUploadDone(false);

    try {
      await photosApi.upload(
        eventId,
        files.map(f => f.file),
        (pct) => setUploadProgress(pct)
      );
      setFiles([]);
      setUploadDone(true);
      onUploaded();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Upload failed. Please try again.";
      setUploadError(msg);
    } finally {
      setUploading(false);
    }
  };

  const progress = Math.max(uploadProgress, socketProgress);

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={`drop-zone glass rounded-2xl border-2 border-dashed transition-all cursor-pointer
          ${isDragActive ? "active border-purple-500" : "border-white/10 hover:border-purple-500/40"}`}
      >
        <input {...getInputProps()} />
        <div className="p-12 text-center">
          <motion.div
            animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 mb-4"
          >
            <Upload size={28} className={isDragActive ? "text-purple-400" : "text-zinc-500"} />
          </motion.div>
          <div className="text-white font-semibold text-lg mb-1">
            {isDragActive ? "Drop photos here!" : "Drag & drop event photos"}
          </div>
          <div className="text-zinc-500 text-sm">or click to browse · JPG, PNG, WebP · up to 20MB each · max 100 at once</div>
        </div>
      </div>

      {/* Files preview */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-zinc-400 text-sm">{files.length} photo{files.length > 1 ? "s" : ""} selected</span>
              <button
                onClick={() => setFiles([])}
                className="text-zinc-500 hover:text-red-400 text-xs transition-colors"
              >
                Clear all
              </button>
            </div>

            <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 max-h-64 overflow-y-auto mb-4">
              {files.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: Math.min(i * 0.02, 0.3) }}
                  className="relative aspect-square group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.preview}
                    alt=""
                    className="w-full h-full object-cover rounded-lg"
                  />
                  {item.status === "done" && (
                    <div className="absolute inset-0 bg-emerald-500/30 rounded-lg flex items-center justify-center">
                      <CheckCircle size={16} className="text-emerald-400" />
                    </div>
                  )}
                  <button
                    onClick={() => removeFile(i)}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={10} className="text-white" />
                  </button>
                </motion.div>
              ))}
            </div>

            {/* Upload progress */}
            {uploading && (
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-zinc-500">Uploading...</span>
                  <span className="text-purple-400">{progress}%</span>
                </div>
                <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-gradient-to-r from-purple-500 to-violet-500 rounded-full"
                  />
                </div>
              </div>
            )}

            {uploadError && (
              <div className="mb-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
                ❌ {uploadError}
              </div>
            )}
            {uploadDone && (
              <div className="mb-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 text-emerald-400 text-sm">
                ✅ Photos uploaded successfully!
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={uploading}
              className="w-full btn-glow text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {uploading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Uploading {files.length} photos...</>
              ) : (
                <><ImageIcon size={16} /> Upload {files.length} Photo{files.length > 1 ? "s" : ""}</>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
