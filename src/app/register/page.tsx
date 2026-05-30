"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Camera, ArrowRight, ArrowLeft, User } from "lucide-react";
import { authApi } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await authApi.adminRegister(form);
      localStorage.setItem("admin_token", res.data.token);
      localStorage.setItem("admin", JSON.stringify(res.data.admin));
      router.push("/dashboard");
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Registration failed";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 relative">
      {/* Back button */}
      <button
        onClick={() => router.push('/')}
        className="fixed top-6 left-6 flex items-center gap-2 text-zinc-400 hover:text-white transition-colors bg-zinc-900/80 border border-white/10 rounded-xl px-4 py-2 text-sm backdrop-blur-sm z-50"
      >
        <ArrowLeft size={16} />
        Back to Home
      </button>
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
              <Camera size={22} className="text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-black text-white">Create Admin Account</h1>
          <p className="text-zinc-500 text-sm mt-2">Start managing your events</p>
        </div>

        <div className="glass rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {["name", "email", "password"].map((field) => (
              <div key={field}>
                <label className="block text-sm font-medium text-zinc-300 mb-2 capitalize">{field}</label>
                <input
                  type={field === "password" ? "password" : field === "email" ? "email" : "text"}
                  required
                  minLength={field === "password" ? 8 : 2}
                  value={form[field as keyof typeof form]}
                  onChange={(e) => setForm(f => ({ ...f, [field]: e.target.value }))}
                  placeholder={field === "name" ? "Your full name" : field === "email" ? "admin@company.com" : "Min 8 characters"}
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>
            ))}

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-glow text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <><User size={16} /> Create Account <ArrowRight size={16} /></>
              )}
            </button>
          </form>
          <div className="mt-6 pt-6 border-t border-white/5 text-center">
            <a href="/login" className="text-zinc-600 text-xs hover:text-purple-400">
              Already have an account? Sign in
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
