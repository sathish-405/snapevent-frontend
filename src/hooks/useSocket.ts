"use client";

import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, { autoConnect: false });
  }
  return socket;
}

type UploadProgressData     = { uploaded: number; total: number; percentage: number };
type UploadCompleteData     = { uploaded: number; total: number };
type ProcessingProgressData = { processed: number; total: number; percentage: number };
type ProcessingCompleteData = { processed: number; total: number; matchedGuests: number };

export function useEventSocket(
  eventId: string | null,
  handlers: {
    onUploadProgress?:     (data: UploadProgressData)     => void;
    onUploadComplete?:     (data: UploadCompleteData)     => void;
    onProcessingProgress?: (data: ProcessingProgressData) => void;
    onProcessingComplete?: (data: ProcessingCompleteData) => void;
  }
) {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    if (!eventId) return;

    const s = getSocket();
    if (!s.connected) s.connect();
    s.emit("join:event", eventId);

    const onUploadProgress     = (d: UploadProgressData)     => handlersRef.current.onUploadProgress?.(d);
    const onUploadComplete     = (d: UploadCompleteData)     => handlersRef.current.onUploadComplete?.(d);
    const onProcessingProgress = (d: ProcessingProgressData) => handlersRef.current.onProcessingProgress?.(d);
    const onProcessingComplete = (d: ProcessingCompleteData) => handlersRef.current.onProcessingComplete?.(d);

    s.on("upload:progress",      onUploadProgress);
    s.on("upload:complete",      onUploadComplete);
    s.on("processing:progress",  onProcessingProgress);
    s.on("processing:complete",  onProcessingComplete);

    return () => {
      s.off("upload:progress",     onUploadProgress);
      s.off("upload:complete",     onUploadComplete);
      s.off("processing:progress", onProcessingProgress);
      s.off("processing:complete", onProcessingComplete);
    };
  }, [eventId]);
}
