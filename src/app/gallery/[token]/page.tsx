"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams } from "next/navigation";
import {
  Download, Share2, Images, Calendar, Check,
  ZoomIn, X, ChevronLeft, ChevronRight
} from "lucide-react";
import { galleryApi } from "@/lib/api";
import { formatDate } from "@/lib/utils";

interface Photo {
  id: string;
  url: string;
  thumbnailUrl: string | null;
  confidence: number;
  createdAt: string;
}

interface GalleryData {
  guest: { name: string; email: string };
  event: { name: string; eventDate?: string; coverImage?: string };
  photos: Photo[];
  total: number;
}

export default function GalleryPage() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<GalleryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    galleryApi.get(token).then(res => {
      setData(res.data);
    }).catch(() => {
      setError("Gallery not found or access denied.");
    }).finally(() => setLoading(false));
  }, [token]);

  const handleDownloadAll = () => {
    const guestToken = localStorage.getItem("guest_token");
    if (!guestToken) {
      alert("Please log in to download all photos");
      return;
    }
    window.open(galleryApi.downloadUrl(token), "_blank");
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const navigate = (dir: number) => {
    if (lightbox === null || !data) return;
    const next = (lightbox + dir + data.photos.length) % data.photos.length;
    setLightbox(next);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-zinc-500 text-sm">Loading your gallery...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h1 className="text-2xl font-bold text-white mb-2">Gallery Unavailable</h1>
        <p className="text-zinc-500">{error}</p>
      </div>
    </div>
  );

  if (!data) return null;

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="relative overflow-hidden border-b border-white/5">
        <div className="absolute inset-0"
          style={{ background: 'linear-gradient(to bottom, rgba(168,85,247,0.1), transparent)' }}
        />
        <div className="relative z-10 max-w-6xl mx-auto px-6 py-12">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-purple-400 text-sm font-medium mb-2">Your Personal Gallery</div>
            <h1 className="text-4xl font-black text-white mb-1">{data.guest.name}</h1>
            <p className="text-zinc-500 text-sm mb-1">{data.event.name}</p>
            {data.event.eventDate && (
              <p className="text-zinc-600 text-xs flex items-center gap-1.5">
                <Calendar size={11} />
                {formatDate(data.event.eventDate)}
              </p>
            )}

            <div className="flex items-center gap-3 mt-6">
              <div className="glass-purple rounded-xl px-4 py-2 text-purple-300 text-sm font-semibold">
                <Images size={14} className="inline mr-1.5" />
                {data.total} photos of you
              </div>
              <button
                onClick={handleDownloadAll}
                className="flex items-center gap-2 glass border border-white/10 rounded-xl px-4 py-2 text-zinc-300 hover:text-white text-sm font-medium transition-all hover:border-purple-500/30"
              >
                <Download size={14} />
                Download All ZIP
              </button>
              <button
                onClick={handleShare}
                className="flex items-center gap-2 glass border border-white/10 rounded-xl px-4 py-2 text-zinc-300 hover:text-white text-sm font-medium transition-all"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Share2 size={14} />}
                {copied ? "Copied!" : "Share Gallery"}
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Photo grid */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {data.photos.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-5xl mb-4">📷</div>
            <h3 className="text-white font-bold text-xl mb-2">No photos yet</h3>
            <p className="text-zinc-500 text-sm">Photos will appear here once the event photos are processed.</p>
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
            {data.photos.map((photo, index) => (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: Math.min(index * 0.04, 0.5) }}
                onClick={() => setLightbox(index)}
                className="relative group cursor-pointer photo-card transition-all duration-300 break-inside-avoid mb-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.thumbnailUrl || photo.url}
                  alt={`Photo ${index + 1}`}
                  className="w-full rounded-xl"
                  loading="lazy"
                />
                {/* Overlay */}
                <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <div className="glass-purple rounded-lg px-2 py-1 text-purple-300 text-xs font-medium">
                      {photo.confidence}% match
                    </div>
                    <div className="w-8 h-8 glass rounded-lg flex items-center justify-center">
                      <ZoomIn size={14} className="text-white" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox !== null && data.photos[lightbox] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.95)', backdropFilter: 'blur(8px)' }}
            onClick={() => setLightbox(null)}
          >
            {/* Close */}
            <button
              className="absolute top-4 right-4 glass rounded-xl p-2 text-zinc-400 hover:text-white z-10"
              onClick={() => setLightbox(null)}
            >
              <X size={20} />
            </button>

            {/* Nav */}
            <button
              className="absolute left-4 glass rounded-xl p-3 text-zinc-400 hover:text-white"
              onClick={(e) => { e.stopPropagation(); navigate(-1); }}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              className="absolute right-4 glass rounded-xl p-3 text-zinc-400 hover:text-white"
              onClick={(e) => { e.stopPropagation(); navigate(1); }}
            >
              <ChevronRight size={20} />
            </button>

            <motion.div
              key={lightbox}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative max-w-4xl max-h-[80vh] px-16"
              onClick={e => e.stopPropagation()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.photos[lightbox].url}
                alt=""
                className="max-w-full max-h-[80vh] rounded-2xl object-contain"
              />
              <div className="absolute bottom-4 left-16 right-16 flex items-center justify-between px-4 py-3 glass rounded-xl">
                <div className="text-white text-sm">
                  {lightbox + 1} / {data.photos.length}
                </div>
                <div className="text-purple-300 text-sm font-medium">
                  AI Confidence: {data.photos[lightbox].confidence}%
                </div>
                <a
                  href={data.photos[lightbox].url}
                  download
                  className="flex items-center gap-1.5 text-zinc-400 hover:text-white text-sm transition-colors"
                >
                  <Download size={14} />
                  Save
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
