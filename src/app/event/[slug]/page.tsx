"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams } from "next/navigation";
import {
  Camera, Upload, CheckCircle2, AlertCircle,
  User, Mail, Phone, Sparkles
} from "lucide-react";
import Webcam from "react-webcam";
import { eventsApi, facesApi } from "@/lib/api";

type Step = "info" | "selfie" | "success";
type CaptureMode = "upload" | "camera";

interface EventInfo {
  name: string;
  description?: string;
  venue?: string;
  coverImage?: string;
}

export default function EventRegistrationPage() {
  const { slug } = useParams<{ slug: string }>();
  const [event, setEvent] = useState<EventInfo | null>(null);
  const [eventId, setEventId] = useState<string>("");
  const [notFound, setNotFound] = useState(false);
  const [step, setStep] = useState<Step>("info");
  const [captureMode, setCaptureMode] = useState<CaptureMode>("upload");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [selfie, setSelfie] = useState<File | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [guestId, setGuestId] = useState("");
  const webcamRef = useRef<Webcam>(null);

  useEffect(() => {
    eventsApi.get(slug).then(res => {
      setEvent(res.data.event);
      setEventId(res.data.event.id);
    }).catch(() => setNotFound(true));
  }, [slug]);

  const handleCapture = () => {
    if (!webcamRef.current) return;
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    fetch(imageSrc).then(r => r.blob()).then(blob => {
      const file = new File([blob], "selfie.jpg", { type: "image/jpeg" });
      setSelfie(file);
      setSelfiePreview(imageSrc);
      setCaptureMode("upload"); // Switch to preview
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelfie(file);
    setSelfiePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (!selfie) { setError("Please capture or upload a selfie"); return; }
    if (!form.name || !form.email) { setError("Name and email are required"); return; }

    setLoading(true);
    setError("");
    try {
      const res = await facesApi.register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        eventId,
        selfie,
      });
      setGuestId(res.data.guest.id);
      setStep("success");
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Registration failed";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (notFound) return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center">
        <div className="text-5xl mb-4">😕</div>
        <h1 className="text-2xl font-bold text-white mb-2">Event Not Found</h1>
        <p className="text-zinc-500">This event link may have expired or been removed.</p>
      </div>
    </div>
  );

  if (!event) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full blur-3xl opacity-60"
          style={{ background: 'radial-gradient(ellipse, rgba(168,85,247,0.2), transparent 70%)' }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Event header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-purple text-purple-300 text-xs font-medium mb-4">
            <Sparkles size={12} />
            AI Photo Delivery
          </div>
          <h1 className="text-2xl font-black text-white mb-1">{event.name}</h1>
          {event.venue && <p className="text-zinc-500 text-sm">{event.venue}</p>}
        </motion.div>

        <AnimatePresence mode="wait">
          {/* Step 1: Personal Info */}
          {step === "info" && (
            <motion.div
              key="info"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="glass rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
                  <User size={18} className="text-white" />
                </div>
                <div>
                  <h2 className="text-white font-bold">Your Details</h2>
                  <p className="text-zinc-500 text-xs">Step 1 of 2</p>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Full Name *</label>
                  <div className="relative">
                    <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      placeholder="John Smith"
                      className="w-full bg-zinc-900/80 border border-white/10 rounded-xl pl-9 pr-4 py-3 text-white placeholder-zinc-600 text-sm focus:outline-none focus:border-purple-500 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Email Address *</label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      placeholder="john@example.com"
                      className="w-full bg-zinc-900/80 border border-white/10 rounded-xl pl-9 pr-4 py-3 text-white placeholder-zinc-600 text-sm focus:outline-none focus:border-purple-500 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">Phone Number</label>
                  <div className="relative">
                    <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      placeholder="+1 555 0100"
                      className="w-full bg-zinc-900/80 border border-white/10 rounded-xl pl-9 pr-4 py-3 text-white placeholder-zinc-600 text-sm focus:outline-none focus:border-purple-500 transition-colors"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  if (!form.name || !form.email) { setError("Name and email are required"); return; }
                  setError("");
                  setStep("selfie");
                }}
                className="w-full btn-glow text-white font-semibold py-3.5 rounded-xl"
              >
                Continue →
              </button>
              {error && <p className="text-red-400 text-xs mt-3 text-center">{error}</p>}
            </motion.div>
          )}

          {/* Step 2: Selfie */}
          {step === "selfie" && (
            <motion.div
              key="selfie"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="glass rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center">
                  <Camera size={18} className="text-white" />
                </div>
                <div>
                  <h2 className="text-white font-bold">Take a Selfie</h2>
                  <p className="text-zinc-500 text-xs">Step 2 of 2 · Used for face recognition only</p>
                </div>
              </div>

              {/* Mode toggle */}
              <div className="flex gap-2 mb-4">
                {[
                  { mode: "camera" as CaptureMode, icon: Camera, label: "Camera" },
                  { mode: "upload" as CaptureMode, icon: Upload, label: "Upload" },
                ].map(({ mode, icon: Icon, label }) => (
                  <button
                    key={mode}
                    onClick={() => { setCaptureMode(mode); setSelfie(null); setSelfiePreview(null); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all
                      ${captureMode === mode
                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                        : "glass border border-white/10 text-zinc-500 hover:text-zinc-300"
                      }`}
                  >
                    <Icon size={14} /> {label}
                  </button>
                ))}
              </div>

              {/* Camera */}
              {captureMode === "camera" && !selfiePreview && (
                <div className="mb-4">
                  <div className="rounded-2xl overflow-hidden mb-3 aspect-square relative">
                    <Webcam
                      ref={webcamRef}
                      screenshotFormat="image/jpeg"
                      videoConstraints={{ facingMode: "user", aspectRatio: 1 }}
                      className="w-full h-full object-cover"
                    />
                    {/* Face guide overlay */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-40 h-40 rounded-full border-2 border-dashed border-purple-400/60 animate-pulse" />
                    </div>
                  </div>
                  <button
                    onClick={handleCapture}
                    className="w-full btn-glow text-white font-semibold py-3 rounded-xl"
                  >
                    📸 Capture Photo
                  </button>
                </div>
              )}

              {captureMode === "upload" && !selfiePreview && (
                <div className="mb-4 space-y-3">
                  {/* Mobile: take photo with camera */}
                  <label className="block cursor-pointer">
                    <div className="border-2 border-dashed border-purple-500/40 hover:border-purple-500/70 bg-purple-500/5 rounded-2xl p-6 text-center transition-all">
                      <Camera size={28} className="text-purple-400 mx-auto mb-2" />
                      <div className="text-white font-medium text-sm mb-1">Take a Photo</div>
                      <div className="text-zinc-500 text-xs">Opens your camera directly</div>
                    </div>
                    <input type="file" accept="image/*" capture="user" onChange={handleFileUpload} className="hidden" />
                  </label>
                  {/* Or upload from gallery */}
                  <label className="block cursor-pointer">
                    <div className="border-2 border-dashed border-white/10 hover:border-white/20 rounded-2xl p-5 text-center transition-all">
                      <Upload size={24} className="text-zinc-600 mx-auto mb-2" />
                      <div className="text-zinc-400 font-medium text-sm mb-1">Upload from Gallery</div>
                      <div className="text-zinc-600 text-xs">JPG, PNG up to 10MB</div>
                    </div>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
              )}

              {/* Preview */}
              {selfiePreview && (
                <div className="mb-4">
                  <div className="relative rounded-2xl overflow-hidden aspect-square mb-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={selfiePreview} alt="Selfie" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 flex items-end p-3">
                      <div className="glass-purple rounded-lg px-3 py-1.5 text-purple-300 text-xs">
                        ✅ Looking good!
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => { setSelfie(null); setSelfiePreview(null); }}
                    className="w-full glass border border-white/10 text-zinc-400 py-2.5 rounded-xl text-sm hover:text-white transition-colors"
                  >
                    Retake
                  </button>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 mb-3 text-red-400 text-sm">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setStep("info")}
                  className="flex-1 glass border border-white/10 text-zinc-400 py-3 rounded-xl text-sm hover:text-white transition-colors"
                >
                  ← Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!selfie || loading}
                  className="flex-1 btn-glow text-white font-semibold py-3 rounded-xl text-sm disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
                  ) : "Register Now"}
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Success */}
          {step === "success" && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass rounded-2xl p-8 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 15, delay: 0.1 }}
                className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 mb-6"
              >
                <CheckCircle2 size={36} className="text-white" />
              </motion.div>

              <h2 className="text-2xl font-black text-white mb-3">You&apos;re Registered! 🎉</h2>
              <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                Our AI will now scan all event photos and find every one you appear in.
                You&apos;ll receive an email with your personalized gallery as soon as photos are processed.
              </p>

              <div className="glass-purple rounded-xl p-4 text-left mb-6">
                <div className="text-xs text-zinc-500 mb-1">Registered as</div>
                <div className="text-white font-semibold">{form.name}</div>
                <div className="text-purple-300 text-sm">{form.email}</div>
              </div>

              <div className="text-zinc-600 text-xs">
                🔒 Your face data is encrypted and used only for photo matching.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
