"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, QrCode, Upload, Zap, Users, Images, CheckCircle,
  BarChart3, Download, Eye
} from "lucide-react";
import { eventsApi, photosApi } from "@/lib/api";
import { useEventSocket } from "@/hooks/useSocket";
import PhotoUploader from "@/components/dashboard/PhotoUploader";
import QRModal from "@/components/dashboard/QRModal";

interface Stats {
  totalGuests: number;
  totalPhotos: number;
  processedPhotos: number;
  pendingPhotos: number;
  totalMatches: number;
  matchedGuests: number;
  processingRate: number;
}

interface ProcessingState {
  active: boolean;
  processed: number;
  total: number;
  percentage: number;
}

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [event, setEvent] = useState<{ name: string; slug: string; venue?: string } | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "upload" | "process">("overview");
  const [processing, setProcessing] = useState<ProcessingState>({ active: false, processed: 0, total: 0, percentage: 0 });
  const [processMsg, setProcessMsg] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const [eventRes, statsRes] = await Promise.all([
        eventsApi.get(id),
        eventsApi.getStats(id),
      ]);
      setEvent(eventRes.data.event);
      setStats(statsRes.data.stats);
    } catch {
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEventSocket(id, {
    onProcessingProgress: (data) => {
      setProcessing({ active: true, processed: data.processed, total: data.total, percentage: data.percentage });
    },
    onProcessingComplete: (data) => {
      setProcessing({ active: false, processed: data.processed, total: data.total, percentage: 100 });
      setProcessMsg(`✅ Done! ${data.processed} photos processed, ${data.matchedGuests} guests matched.`);
      fetchData();
    },
  });

  const handleProcess = async () => {
    try {
      setProcessMsg("");
      setProcessing(p => ({ ...p, active: true, percentage: 0 }));
      await photosApi.process(id);
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to start processing";
      setProcessMsg(`❌ ${message}`);
      setProcessing(p => ({ ...p, active: false }));
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-start gap-4">
          <button
            onClick={() => router.push("/dashboard")}
            className="mt-1 text-zinc-500 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-black text-white">{event?.name}</h1>
            {event?.venue && <p className="text-zinc-500 text-sm mt-1">{event.venue}</p>}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={`/event/${event?.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-xl glass border border-white/10 text-zinc-300 hover:text-white text-sm font-medium transition-all"
          >
            <Eye size={14} />
            Registration Page
          </a>
          <button
            onClick={() => setShowQR(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl glass-purple border border-purple-500/20 text-purple-300 text-sm font-medium"
          >
            <QrCode size={14} />
            View QR Code
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Registered Guests", value: stats.totalGuests, icon: Users, color: "text-purple-400" },
            { label: "Photos Uploaded", value: stats.totalPhotos, icon: Images, color: "text-blue-400" },
            { label: "Photos Processed", value: stats.processedPhotos, icon: CheckCircle, color: "text-emerald-400" },
            { label: "Guests Matched", value: stats.matchedGuests, icon: BarChart3, color: "text-amber-400" },
          ].map((s) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl p-5"
            >
              <s.icon size={20} className={`${s.color} mb-3`} />
              <div className="text-3xl font-black text-white">{s.value}</div>
              <div className="text-xs text-zinc-500 mt-1">{s.label}</div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Processing progress */}
      {(processing.active || processing.percentage > 0) && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-purple rounded-2xl p-5 mb-6 border border-purple-500/20"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-purple-300 font-medium text-sm">
              <Zap size={14} className={processing.active ? "animate-pulse" : ""} />
              {processing.active ? "AI Processing in Progress..." : "Processing Complete"}
            </div>
            <span className="text-purple-400 font-bold">{processing.percentage}%</span>
          </div>
          <div className="w-full h-2 bg-purple-900/40 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${processing.percentage}%` }}
              transition={{ duration: 0.5 }}
              className="h-full bg-gradient-to-r from-purple-500 to-violet-500 rounded-full"
            />
          </div>
          {processing.total > 0 && (
            <div className="text-xs text-purple-400/70 mt-2">
              {processing.processed} / {processing.total} photos
            </div>
          )}
        </motion.div>
      )}

      {processMsg && (
        <div className="glass rounded-xl px-4 py-3 mb-6 text-sm text-zinc-300">{processMsg}</div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 glass rounded-xl p-1 w-fit">
        {[
          { id: "overview", label: "Overview" },
          { id: "upload", label: "Upload Photos" },
          { id: "process", label: "AI Processing" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
              ${activeTab === tab.id ? "bg-purple-500/20 text-purple-300" : "text-zinc-500 hover:text-zinc-300"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "upload" && (
        <PhotoUploader eventId={id} onUploaded={fetchData} />
      )}

      {activeTab === "process" && (
        <div className="glass rounded-2xl p-8 text-center">
          <div className="text-5xl mb-4">🤖</div>
          <h3 className="text-white font-bold text-xl mb-2">AI Face Recognition</h3>
          <p className="text-zinc-500 text-sm mb-2">
            Analyzes all uploaded photos and matches faces against registered guests.
          </p>
          <p className="text-zinc-600 text-xs mb-8">
            {stats?.pendingPhotos} photos pending · {stats?.totalGuests} guests registered
          </p>
          <button
            onClick={handleProcess}
            disabled={processing.active || (stats?.pendingPhotos === 0)}
            className="btn-glow flex items-center gap-2 text-white font-semibold px-8 py-4 rounded-xl mx-auto disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Zap size={18} />
            {processing.active ? "Processing..." : "Start AI Processing"}
          </button>
          {stats?.pendingPhotos === 0 && (
            <p className="text-emerald-400 text-sm mt-4">✅ All photos have been processed</p>
          )}
        </div>
      )}

      {activeTab === "overview" && (
        <div className="glass rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-4">Processing Progress</h3>
          {stats && (
            <>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-zinc-500">Overall Progress</span>
                <span className="text-purple-400">{stats.processingRate}%</span>
              </div>
              <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden mb-6">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${stats.processingRate}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-purple-500 to-violet-500 rounded-full"
                />
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-black text-emerald-400">{stats.processedPhotos}</div>
                  <div className="text-xs text-zinc-500">Processed</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-amber-400">{stats.pendingPhotos}</div>
                  <div className="text-xs text-zinc-500">Pending</div>
                </div>
                <div>
                  <div className="text-2xl font-black text-purple-400">{stats.totalMatches}</div>
                  <div className="text-xs text-zinc-500">Total Matches</div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {showQR && event && (
        <QRModal eventSlug={event.slug} eventId={id} onClose={() => setShowQR(false)} />
      )}
    </div>
  );
}
