"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Calendar, Users, Images, QrCode, ChevronRight, Trash2 } from "lucide-react";
import { formatDate, formatNumber } from "@/lib/utils";
import { eventsApi } from "@/lib/api";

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

interface Props {
  event: Event;
  index: number;
  onRefresh: () => void;
}

export default function EventCard({ event, index, onRefresh }: Props) {
  const router = useRouter();

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this event? This cannot be undone.")) return;
    try {
      await eventsApi.delete(event.id);
      onRefresh();
    } catch {
      alert("Failed to delete event");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      onClick={() => router.push(`/dashboard/event/${event.id}`)}
      className="glass rounded-2xl p-5 cursor-pointer hover:border-purple-500/30 transition-all group relative overflow-hidden"
    >
      {/* Status indicator */}
      <div className="absolute top-4 right-4 flex items-center gap-1.5">
        <div className={`w-2 h-2 rounded-full ${event.isActive ? "bg-emerald-400 animate-pulse" : "bg-zinc-600"}`} />
        <span className={`text-xs ${event.isActive ? "text-emerald-400" : "text-zinc-500"}`}>
          {event.isActive ? "Active" : "Inactive"}
        </span>
      </div>

      <div className="pr-20">
        <h3 className="text-white font-bold text-lg mb-1 truncate">{event.name}</h3>
        {event.venue && (
          <p className="text-zinc-500 text-sm mb-3 truncate">{event.venue}</p>
        )}
      </div>

      <div className="flex items-center gap-4 text-sm text-zinc-500 mb-4">
        {event.eventDate && (
          <span className="flex items-center gap-1.5">
            <Calendar size={12} />
            {formatDate(event.eventDate)}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-sm">
            <Users size={13} className="text-purple-400" />
            <span className="text-zinc-300">{formatNumber(event._count.guests)}</span>
            <span className="text-zinc-600">guests</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <Images size={13} className="text-blue-400" />
            <span className="text-zinc-300">{formatNumber(event._count.photos)}</span>
            <span className="text-zinc-600">photos</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDelete}
            className="p-2 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
          >
            <Trash2 size={14} />
          </button>
          <div className="flex items-center gap-1 text-purple-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
            Manage
            <ChevronRight size={14} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
