"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Download, Copy, Check } from "lucide-react";
import { eventsApi } from "@/lib/api";

interface Props {
  eventId: string;
  eventSlug: string;
  onClose: () => void;
}

export default function QRModal({ eventId, eventSlug, onClose }: Props) {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [regUrl, setRegUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    eventsApi.getQR(eventId).then(res => {
      setQrCode(res.data.qrCode);
      setRegUrl(res.data.registrationUrl);
    });
  }, [eventId]);

  const handleCopy = () => {
    navigator.clipboard.writeText(regUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!qrCode) return;
    const a = document.createElement("a");
    a.href = qrCode;
    a.download = `qr-${eventSlug}.png`;
    a.click();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center px-4"
        style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="glass rounded-2xl p-8 w-full max-w-sm border border-white/10 text-center"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex justify-end mb-4">
            <button onClick={onClose} className="text-zinc-500 hover:text-white">
              <X size={20} />
            </button>
          </div>

          <h2 className="text-xl font-bold text-white mb-1">Event QR Code</h2>
          <p className="text-zinc-500 text-sm mb-6">Guests scan this to register their face</p>

          {qrCode ? (
            <div className="inline-block p-4 bg-white rounded-2xl mb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrCode} alt="QR Code" className="w-48 h-48" />
            </div>
          ) : (
            <div className="w-56 h-56 bg-zinc-800 rounded-2xl mx-auto mb-6 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          <div className="flex items-center gap-2 mb-4">
            <div className="flex-1 bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-zinc-400 text-xs truncate text-left">
              {regUrl || "Loading..."}
            </div>
            <button
              onClick={handleCopy}
              className="p-2.5 glass rounded-xl border border-white/10 text-zinc-400 hover:text-white transition-colors"
            >
              {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            </button>
          </div>

          <button
            onClick={handleDownload}
            disabled={!qrCode}
            className="w-full btn-glow text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 text-sm"
          >
            <Download size={14} />
            Download QR Code
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
