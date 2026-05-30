"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Camera, QrCode, Zap, Shield, Download, Users,
  ArrowRight, Star, CheckCircle2, Sparkles
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i: number = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.21, 0.47, 0.32, 0.98] }
  }),
};

const features = [
  {
    icon: QrCode,
    title: "Scan QR Code",
    description: "Every event gets a unique QR code. Guests scan it to instantly open their registration page.",
    color: "from-purple-500 to-violet-600",
  },
  {
    icon: Camera,
    title: "Face Registration",
    description: "Take a quick selfie or upload a photo. Our AI securely captures your facial signature.",
    color: "from-pink-500 to-rose-600",
  },
  {
    icon: Zap,
    title: "AI Matching",
    description: "DeepFace AI scans thousands of event photos and finds every photo you appear in — instantly.",
    color: "from-amber-500 to-orange-600",
  },
  {
    icon: Download,
    title: "Instant Delivery",
    description: "Your personalized gallery arrives by email. Download all photos as a ZIP with one click.",
    color: "from-emerald-500 to-teal-600",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description: "Face embeddings are encrypted. Photos are stored securely. Your data stays yours.",
    color: "from-blue-500 to-cyan-600",
  },
  {
    icon: Users,
    title: "Multi-Guest Events",
    description: "Handle weddings, conferences, festivals with thousands of guests and millions of photos.",
    color: "from-indigo-500 to-purple-600",
  },
];

const stats = [
  { value: "99.4%", label: "Recognition Accuracy" },
  { value: "<2s", label: "Per Photo Processing" },
  { value: "10K+", label: "Photos Per Event" },
  { value: "256-bit", label: "Data Encryption" },
];

const steps = [
  { step: "01", title: "Create Event", desc: "Admin creates event and gets a unique QR code to share." },
  { step: "02", title: "Guests Register", desc: "Guests scan QR, enter details, and capture their selfie." },
  { step: "03", title: "Upload Photos", desc: "Admin bulk-uploads event photos via drag & drop dashboard." },
  { step: "04", title: "AI Processing", desc: "Our AI detects and matches every face in every photo." },
  { step: "05", title: "Photos Delivered", desc: "Guests receive email with their personalized photo gallery." },
];

export default function LandingPage() {
  return (
    <main className="relative overflow-hidden">
      {/* Background grid */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(rgba(168,85,247,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(168,85,247,0.03) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] rounded-full blur-3xl"
          style={{ background: 'radial-gradient(ellipse, rgba(168,85,247,0.12) 0%, transparent 70%)' }}
        />
        <div className="absolute bottom-0 right-0 w-[500px] h-[400px] rounded-full blur-3xl"
          style={{ background: 'radial-gradient(ellipse, rgba(99,102,241,0.08) 0%, transparent 70%)' }}
        />
      </div>

      {/* Nav */}
      <motion.nav
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-50 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-glow-purple">
            <Camera className="w-4.5 h-4.5 text-white" size={18} />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">SnapEvent</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-zinc-400">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
          <a href="#stats" className="hover:text-white transition-colors">Technology</a>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login"
            className="text-sm text-zinc-400 hover:text-white transition-colors px-4 py-2">
            Sign In
          </Link>
          <Link href="/login"
            className="btn-glow text-sm font-semibold text-white px-5 py-2.5 rounded-xl">
            Admin Portal →
          </Link>
        </div>
      </motion.nav>

      {/* Hero */}
      <section className="relative z-10 pt-20 pb-32 px-6 text-center max-w-6xl mx-auto">
        <motion.div
          initial="hidden" animate="visible"
          variants={fadeUp} custom={0}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-purple text-purple-300 text-sm font-medium mb-8"
        >
          <Sparkles size={14} className="text-purple-400" />
          Powered by ArcFace AI + DeepFace
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
        </motion.div>

        <motion.h1
          initial="hidden" animate="visible"
          variants={fadeUp} custom={1}
          className="text-6xl md:text-8xl font-black tracking-tight leading-none mb-6"
        >
          <span className="text-white">Your Event.</span>
          <br />
          <span className="gradient-text">Your Photos.</span>
          <br />
          <span className="text-white">Instantly.</span>
        </motion.h1>

        <motion.p
          initial="hidden" animate="visible"
          variants={fadeUp} custom={2}
          className="text-xl text-zinc-400 max-w-2xl mx-auto mb-12 leading-relaxed"
        >
          Scan the QR code, take a selfie, and receive every photo you appear in —
          automatically delivered to your inbox using AI face recognition.
          No app. No login. Just magic.
        </motion.p>

        <motion.div
          initial="hidden" animate="visible"
          variants={fadeUp} custom={3}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link href="/login"
            className="btn-glow text-white font-semibold text-lg px-8 py-4 rounded-2xl flex items-center gap-2 group">
            Get Started Free
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <a href="#how-it-works"
            className="glass border border-white/10 text-white font-medium text-lg px-8 py-4 rounded-2xl hover:border-purple-500/40 transition-all">
            See How It Works
          </a>
        </motion.div>

        {/* Hero visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-20 relative"
        >
          {/* Mock dashboard preview */}
          <div className="glass gradient-border rounded-3xl p-1 max-w-4xl mx-auto shadow-glow-purple-lg">
            <div className="bg-zinc-950 rounded-[22px] overflow-hidden">
              {/* Browser bar */}
              <div className="flex items-center gap-2 px-4 py-3 bg-zinc-900 border-b border-white/5">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                  <div className="w-3 h-3 rounded-full bg-green-500/70" />
                </div>
                <div className="flex-1 mx-4 bg-zinc-800 rounded-md px-3 py-1 text-xs text-zinc-500">
                  snapevent.app/dashboard
                </div>
              </div>
              {/* Dashboard mockup */}
              <div className="p-6 grid grid-cols-3 gap-4">
                {[
                  { label: "Total Guests", value: "1,284", color: "text-purple-400" },
                  { label: "Photos Processed", value: "8,472", color: "text-blue-400" },
                  { label: "Matches Found", value: "5,891", color: "text-emerald-400" },
                ].map((stat) => (
                  <div key={stat.label} className="glass rounded-xl p-4">
                    <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                    <div className="text-xs text-zinc-500 mt-1">{stat.label}</div>
                  </div>
                ))}
                <div className="col-span-3 glass rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm text-zinc-300 font-medium">AI Processing</div>
                    <div className="text-xs text-purple-400">87% complete</div>
                  </div>
                  <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "87%" }}
                      transition={{ duration: 2, delay: 1, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-purple-500 to-violet-500 rounded-full"
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 + i * 0.1 }}
                        className="aspect-video bg-zinc-800 rounded-lg overflow-hidden relative"
                      >
                        <div className="absolute inset-0 shimmer" />
                        {i < 6 && (
                          <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center">
                            <CheckCircle2 size={10} className="text-white" />
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating elements */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-8 top-1/3 glass-purple rounded-2xl p-4 hidden lg:block"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                <span className="text-white text-xs font-bold">AI</span>
              </div>
              <div>
                <div className="text-white text-sm font-semibold">Match Found!</div>
                <div className="text-purple-300 text-xs">Confidence: 96.2%</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -right-8 top-1/4 glass rounded-2xl p-4 hidden lg:block border border-white/10"
          >
            <div className="text-center">
              <div className="text-2xl font-black text-white">42</div>
              <div className="text-xs text-zinc-400">photos found</div>
              <div className="text-xs text-emerald-400 mt-1">✓ Delivered</div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats */}
      <section id="stats" className="relative z-10 py-20 border-y border-white/5">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial="hidden" whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp} custom={i}
                className="text-center"
              >
                <div className="text-4xl md:text-5xl font-black gradient-text mb-2">{stat.value}</div>
                <div className="text-sm text-zinc-500">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden" whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-center mb-20"
          >
            <div className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-4">Features</div>
            <h2 className="text-5xl font-black text-white mb-6">Everything You Need</h2>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              From QR registration to ZIP download, every step is seamless, fast, and beautiful.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial="hidden" whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp} custom={i % 3}
                className="group glass rounded-2xl p-6 hover:border-purple-500/30 transition-all duration-300 hover:shadow-glow-purple cursor-default"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon size={22} className="text-white" />
                </div>
                <h3 className="text-white font-bold text-lg mb-2">{feature.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="relative z-10 py-32 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial="hidden" whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-center mb-20"
          >
            <div className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-4">Process</div>
            <h2 className="text-5xl font-black text-white mb-6">How It Works</h2>
          </motion.div>

          <div className="space-y-6">
            {steps.map((step, i) => (
              <motion.div
                key={step.step}
                initial="hidden" whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp} custom={i * 0.5}
                className="flex items-start gap-6 glass rounded-2xl p-6 hover:border-purple-500/20 transition-all"
              >
                <div className="text-4xl font-black gradient-text opacity-50 w-14 shrink-0">{step.step}</div>
                <div>
                  <h3 className="text-white font-bold text-lg mb-1">{step.title}</h3>
                  <p className="text-zinc-400 text-sm">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-32 px-6">
        <motion.div
          initial="hidden" whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="max-w-3xl mx-auto text-center"
        >
          <div className="glass-purple rounded-3xl p-12 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10"
              style={{ background: 'radial-gradient(ellipse at center, rgba(168,85,247,0.8), transparent 70%)' }}
            />
            <div className="relative z-10">
              <div className="text-5xl mb-6">📸</div>
              <h2 className="text-4xl font-black text-white mb-4">Ready to Wow Your Guests?</h2>
              <p className="text-zinc-400 text-lg mb-8">
                Set up your first event in under 5 minutes. No technical expertise needed.
              </p>
              <Link href="/login"
                className="btn-glow inline-flex items-center gap-2 text-white font-bold text-lg px-10 py-4 rounded-2xl group">
                Start Free Today
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <div className="mt-6 flex items-center justify-center gap-6 text-sm text-zinc-500">
                {["No credit card", "Unlimited events", "Cancel anytime"].map(t => (
                  <div key={t} className="flex items-center gap-1.5">
                    <Star size={12} className="text-purple-400" fill="currentColor" />
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
              <Camera size={14} className="text-white" />
            </div>
            <span className="text-white font-bold">SnapEvent</span>
          </div>
          <p className="text-zinc-600 text-sm">© 2024 SnapEvent. AI-powered photo delivery for events.</p>
        </div>
      </footer>
    </main>
  );
}
