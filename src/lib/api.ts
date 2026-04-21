const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

type FetchOptions = RequestInit & {
  token?: string;
};

async function apiFetch<T = unknown>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { token, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((fetchOptions.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    const err = new Error(body.error || `HTTP ${res.status}`);
    (err as any).status = res.status;
    throw err;
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ── AUTH ─────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { email: string; password: string; name?: string }) =>
    apiFetch<{ user: any; token: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    apiFetch<{ user: any; token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  me: (token: string) =>
    apiFetch<any>("/api/auth/me", { token }),

  updateProfile: (token: string, data: { name?: string; university?: string; department?: string; level?: string }) =>
    apiFetch<any>("/api/auth/me", { method: "PUT", body: JSON.stringify(data), token }),
};

// ── PROJECTS ──────────────────────────────────────────────────────────────
export const projectsApi = {
  create: (token: string, data: {
    title: string;
    type: string;
    university?: string;
    department?: string;
    level?: string;
    referencingStyle?: string;
  }) =>
    apiFetch<any>("/api/projects", {
      method: "POST",
      body: JSON.stringify(data),
      token,
    }),

  list: (token: string) =>
    apiFetch<any[]>("/api/projects", { token }),

  get: (token: string, id: string) =>
    apiFetch<any>(`/api/projects/${id}`, { token }),

  update: (token: string, id: string, data: Partial<any>) =>
    apiFetch<any>(`/api/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      token,
    }),

  delete: (token: string, id: string) =>
    apiFetch<{ message: string }>(`/api/projects/${id}`, {
      method: "DELETE",
      token,
    }),
};

// ── CHAPTERS ───────────────────────────────────────────────────────────────
export const chaptersApi = {
  list: (token: string, projectId: string) =>
    apiFetch<any[]>(`/api/chapters/${projectId}`, { token }),

  updateStatus: (token: string, id: string, data: { status: string }) =>
    apiFetch<any>(`/api/chapters/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
      token,
    }),
};

// ── SECTIONS ──────────────────────────────────────────────────────────────
export const sectionsApi = {
  get: (token: string, id: string) =>
    apiFetch<any>(`/api/sections/${id}`, { token }),

  update: (token: string, id: string, data: { content?: string; title?: string; status?: string; aiScore?: number }) =>
    apiFetch<any>(`/api/sections/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      token,
    }),
};

// ── AI ────────────────────────────────────────────────────────────────────
export const aiApi = {
  generate: (token: string, data: { projectId: string; sectionId: string; prompt?: string }) =>
    apiFetch<any>("/api/ai/generate", {
      method: "POST",
      body: JSON.stringify(data),
      token,
    }),

  extractGuidelines: (token: string, data: { text: string }) =>
    apiFetch<any>("/api/ai/extract-guidelines", {
      method: "POST",
      body: JSON.stringify(data),
      token,
    }),

  humanize: (token: string, data: { content: string }) =>
    apiFetch<any>("/api/ai/humanize", {
      method: "POST",
      body: JSON.stringify(data),
      token,
    }),

  qualityScore: (token: string, data: { content: string }) =>
    apiFetch<any>("/api/ai/quality-score", {
      method: "POST",
      body: JSON.stringify(data),
      token,
    }),

  addReferences: (token: string, data: { projectId: string; sectionId: string }) =>
    apiFetch<any>("/api/ai/add-references", {
      method: "POST",
      body: JSON.stringify(data),
      token,
    }),
};

// ── PAYMENTS ──────────────────────────────────────────────────────────────
export const paymentsApi = {
  list: (token: string) =>
    apiFetch<any[]>(`/api/payments`, { token }),

  initiatePaystack: (token: string, data: { plan: string; amount: number }) =>
    apiFetch<any>("/api/payments/paystack/initiate", {
      method: "POST",
      body: JSON.stringify(data),
      token,
    }),

  initiateFlutterwave: (token: string, data: { plan: string; amount: number }) =>
    apiFetch<any>("/api/payments/flutterwave/initiate", {
      method: "POST",
      body: JSON.stringify(data),
      token,
    }),
};

// ── SUBSCRIPTIONS ─────────────────────────────────────────────────────────
export const subscriptionsApi = {
  get: (token: string) =>
    apiFetch<any>("/api/subscriptions", { token }),

  createStripeCheckout: (token: string, data: { plan: string }) =>
    apiFetch<any>("/api/subscriptions/create-checkout", {
      method: "POST",
      body: JSON.stringify(data),
      token,
    }),
};

// ── UPLOAD ────────────────────────────────────────────────────────────────
export const uploadApi = {
  uploadGuidelines: async (token: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${BASE_URL}/api/upload/guidelines`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(body.error || `Upload failed: ${res.status}`);
    }

    return res.json();
  },

  updateProjectGuidelines: (token: string, projectId: string, data: { rules?: any; fileUrl?: string }) =>
    apiFetch<any>(`/api/upload/guidelines/${projectId}`, {
      method: "PUT",
      body: JSON.stringify(data),
      token,
    }),
};

// ── EXPORT ────────────────────────────────────────────────────────────────
export const exportApi = {
  downloadDocx: async (token: string, projectId: string) => {
    const res = await fetch(`${BASE_URL}/api/export/docx/${projectId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(body.error || `Export failed: ${res.status}`);
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `project.docx`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },
};
