"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Camera, Plus, LogOut, BarChart3, Images, Users,
  Zap, QrCode, Calendar, ChevronRight, Settings
} from "lucide-react";
import { eventsApi } from "@/lib/api";
import { formatDate, formatNumber } from "@/lib/utils";
import CreateEventModal from "@/components/dashboard/CreateEventModal";
import EventCard from "@/components/dashboard/EventCard";

interface Event {
  id: string;
  name: string;
  slug: string;
  venue?: string;
  eventDate?: string;
  isActive: boolean;
  createdAt: string;
  _count: { guests: number; photos: number };
}

interface Admin {
  name: string;
  email: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await eventsApi.list();
      setEvents(res.data.events);
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) { router.push("/login"); return; }
    const adminData = localStorage.getItem("admin");
    if (adminData) setAdmin(JSON.parse(adminData));
    fetchEvents();
  }, [router, fetchEvents]);

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin");
    router.push("/login");
  };

  const totalGuests = events.reduce((s, e) => s + e._count.guests, 0);
  const totalPhotos = events.reduce((s, e) => s + e._count.photos, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 glass border-r border-white/5 flex flex-col z-40">
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
              <Camera size={16} className="text-white" />
            </div>
            <span className="font-bold text-white">SnapEvent</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {[
            { icon: BarChart3, label: "Dashboard", active: true },
            { icon: Calendar, label: "Events" },
            { icon: Images, label: "Photos" },
            { icon: Users, label: "Guests" },
            { icon: Settings, label: "Settings" },
          ].map(({ icon: Icon, label, active }) => (
            <button
              key={label}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                ${active
                  ? "bg-purple-500/15 text-purple-300 border border-purple-500/20"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-xs font-bold">
              {admin?.name?.[0]?.toUpperCase() || "A"}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-white truncate">{admin?.name}</div>
              <div className="text-xs text-zinc-500 truncate">{admin?.email}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-500/10 text-sm transition-all"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="ml-64 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-white">Dashboard</h1>
            <p className="text-zinc-500 text-sm mt-1">Welcome back, {admin?.name?.split(" ")[0]}</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowCreate(true)}
            className="btn-glow flex items-center gap-2 text-white font-semibold px-5 py-2.5 rounded-xl text-sm"
          >
            <Plus size={16} />
            New Event
          </motion.button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Events", value: events.length, icon: Calendar, color: "from-purple-500 to-violet-600" },
            { label: "Total Guests", value: formatNumber(totalGuests), icon: Users, color: "from-blue-500 to-cyan-600" },
            { label: "Photos Uploaded", value: formatNumber(totalPhotos), icon: Images, color: "from-emerald-500 to-teal-600" },
            { label: "AI Processing", value: "Active", icon: Zap, color: "from-amber-500 to-orange-600" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass rounded-2xl p-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-zinc-500 text-xs font-medium mb-2">{stat.label}</div>
                  <div className="text-2xl font-black text-white">{stat.value}</div>
                </div>
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center opacity-80`}>
                  <stat.icon size={18} className="text-white" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Events list */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Your Events</h2>
          <span className="text-zinc-500 text-sm">{events.length} events</span>
        </div>

        {events.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass rounded-2xl p-16 text-center"
          >
            <div className="text-5xl mb-4">🎉</div>
            <h3 className="text-white font-bold text-xl mb-2">No events yet</h3>
            <p className="text-zinc-500 text-sm mb-6">Create your first event to get started</p>
            <button
              onClick={() => setShowCreate(true)}
              className="btn-glow text-white font-semibold px-6 py-3 rounded-xl text-sm"
            >
              Create Event
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {events.map((event, i) => (
              <EventCard key={event.id} event={event} index={i} onRefresh={fetchEvents} />
            ))}
          </div>
        )}
      </div>

      {showCreate && (
        <CreateEventModal
          onClose={() => setShowCreate(false)}
          onCreated={() => { setShowCreate(false); fetchEvents(); }}
        />
      )}
    </div>
  );
}
