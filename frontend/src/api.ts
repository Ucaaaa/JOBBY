
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

type ApiOptions = {
  method?: string;
  body?: unknown;
};

export async function api<T = any>(
  path: string,
  opts: ApiOptions = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error(
      "Backend API belum dikonfigurasi. Fitur ini masih menggunakan API Flask dan belum dimigrasikan ke Supabase."
    );
  }

  const token = localStorage.getItem("jobby_token");

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${API_URL}/api${normalizedPath}`, {
    method: opts.method || "GET",
    headers,
    body:
      opts.body !== undefined
        ? JSON.stringify(opts.body)
        : undefined,
  });

  if (response.status === 204) {
    return null as T;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token) {
      localStorage.removeItem("jobby_token");
      window.location.href = "/login";
    }

    throw new Error(
      data.error || `Request gagal dengan status ${response.status}`
    );
  }

  return data as T;
}

export const STATUSES = [
  "Wishlist",
  "Applied",
  "Document Screening",
  "Assessment Test",
  "Interview",
  "Offering",
  "Accepted",
  "Rejected",
  "Withdrawn",
];

export const STATUS_COLOR: Record<string, string> = {
  Wishlist: "bg-lav",
  Applied: "bg-sky-soft",
  "Document Screening": "bg-sky-soft",
  "Assessment Test": "bg-butter",
  Interview: "bg-butter",
  Offering: "bg-meadow/60",
  Accepted: "bg-meadow",
  Rejected: "bg-bubble",
  Withdrawn: "bg-gray-200",
};
