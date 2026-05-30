import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 60000, // 60s default
});

// Request interceptor — attach token
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token =
      localStorage.getItem("admin_token") ||
      localStorage.getItem("guest_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor — handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("guest_token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────
export const authApi = {
  adminLogin: (data: { email: string; password: string }) =>
    api.post("/auth/admin/login", data),
  adminRegister: (data: { name: string; email: string; password: string }) =>
    api.post("/auth/admin/register", data),
  requestOtp: (data: { email: string; eventId: string }) =>
    api.post("/auth/guest/request-otp", data),
  verifyOtp: (data: { email: string; eventId: string; otp: string }) =>
    api.post("/auth/guest/verify-otp", data),
};

// ── Events ────────────────────────────────────────────
export const eventsApi = {
  create: (data: {
    name: string;
    description?: string;
    venue?: string;
    eventDate?: string;
    expiresAt?: string;
  }) => api.post("/events", data),
  list: () => api.get("/events"),
  get: (id: string) => api.get(`/events/${id}`),
  getQR: (id: string) => api.get(`/events/${id}/qr`),
  getStats: (id: string) => api.get(`/events/${id}/stats`),
  update: (id: string, data: object) => api.put(`/events/${id}`, data),
  delete: (id: string) => api.delete(`/events/${id}`),
};

// ── Photos ────────────────────────────────────────────
export const photosApi = {
  upload: (eventId: string, files: File[], onProgress?: (pct: number) => void) => {
    const formData = new FormData();
    formData.append("eventId", eventId);
    files.forEach((f) => formData.append("photos", f));
    return api.post("/photos/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 300000, // 5 min for large uploads
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      },
    });
  },
  process: (eventId: string) => api.post(`/photos/${eventId}/process`),
  status: (eventId: string) => api.get(`/photos/${eventId}/status`),
  list: (eventId: string, page = 1) =>
    api.get(`/photos/${eventId}?page=${page}`),
  delete: (photoId: string) => api.delete(`/photos/${photoId}`),
};

// ── Faces ─────────────────────────────────────────────
export const facesApi = {
  register: (data: {
    name: string;
    phone?: string;
    email: string;
    eventId: string;
    selfie: File;
  }) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("eventId", data.eventId);
    if (data.phone) formData.append("phone", data.phone);
    formData.append("selfie", data.selfie);
    return api.post("/faces/register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 120000, // 2 min for Cloudinary + AI
    });
  },
  status: (guestId: string) => api.get(`/faces/${guestId}/status`),
};

// ── Gallery ───────────────────────────────────────────
export const galleryApi = {
  get: (token: string) => api.get(`/gallery/${token}`),
  downloadUrl: (token: string) =>
    `${API_URL}/api/gallery/${token}/download`,
};
