
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  Search,
  Building2,
  MapPin,
  Globe,
  BriefcaseBusiness,
  ExternalLink,
  Sparkles,
  X,
} from "lucide-react";
import { supabase } from "../supabase";
import { useAuth } from "../contexts/Auth";
import { Empty, Win } from "../components/ui";

type Company = {
  id: string;
  user_id: string;
  name: string;
  industry: string | null;
  location: string | null;
  website: string | null;
  logo_url: string | null;
  career_page: string | null;
  description: string | null;
  research_notes: string | null;
  created_at?: string;
  updated_at?: string;
};

type CompanyForm = {
  id?: string;
  name: string;
  industry: string;
  location: string;
  website: string;
  logo_url: string;
  career_page: string;
  description: string;
  research_notes: string;
};

const EMPTY_FORM: CompanyForm = {
  name: "",
  industry: "",
  location: "",
  website: "",
  logo_url: "",
  career_page: "",
  description: "",
  research_notes: "",
};

export default function Companies() {
  const { user } = useAuth();

  const [rows, setRows] = useState<Company[]>([]);
  const [q, setQ] = useState("");
  const [form, setForm] = useState<CompanyForm | null>(null);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    if (!user) {
      setRows([]);
      return;
    }

    setLoading(true);
    setErr("");

    try {
      const { data, error } = await supabase
        .from("companies")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (error) throw error;

      setRows((data || []) as Company[]);
    } catch (error) {
      setErr(
        error instanceof Error
          ? error.message
          : "Gagal memuat data perusahaan.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();

    if (new URLSearchParams(window.location.search).has("new")) {
      setForm({ ...EMPTY_FORM });
    }
  }, [user?.id]);

  const shown = rows.filter((company) =>
    `${company.name} ${company.industry || ""} ${company.location || ""}`
      .toLowerCase()
      .includes(q.toLowerCase()),
  );

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!user || !form) return;

    setErr("");
    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        industry: form.industry.trim() || null,
        location: form.location.trim() || null,
        website: form.website.trim() || null,
        logo_url: form.logo_url.trim() || null,
        career_page: form.career_page.trim() || null,
        description: form.description.trim() || null,
        research_notes: form.research_notes.trim() || null,
      };

      if (form.id) {
        const { error } = await supabase
          .from("companies")
          .update(payload)
          .eq("id", form.id)
          .eq("user_id", user.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("companies")
          .insert({
            ...payload,
            user_id: user.id,
          });

        if (error) throw error;
      }

      setForm(null);
      await load();
    } catch (error) {
      setErr(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan perusahaan.",
      );
    } finally {
      setSaving(false);
    }
  };

  const del = async (company: Company) => {
    if (!user) return;

    if (
      !window.confirm(
        `Hapus ${company.name}? Lamaran terkait tidak ikut terhapus.`,
      )
    ) {
      return;
    }

    setErr("");

    try {
      const { error } = await supabase
        .from("companies")
        .delete()
        .eq("id", company.id)
        .eq("user_id", user.id);

      if (error) throw error;

      await load();
    } catch (error) {
      setErr(
        error instanceof Error
          ? error.message
          : "Gagal menghapus perusahaan.",
      );
    }
  };

  const field = (key: keyof CompanyForm) => ({
    value: form?.[key] ?? "",
    onChange: (
      e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) =>
      setForm((current) =>
        current
          ? { ...current, [key]: e.target.value }
          : current,
      ),
  });

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-[2rem] border-2 border-choc bg-butter p-6 shadow-[5px_5px_0px_#49352c] sm:p-8">
        <div className="absolute -right-5 -top-8 rotate-12 text-[110px] opacity-15">
          🏢
        </div>
        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-choc bg-paper px-3 py-1 text-xs font-bold uppercase tracking-wider text-choc">
            <Sparkles size={13} /> Your career directory
          </span>
          <h1 className="mt-4 font-head text-4xl font-extrabold text-choc sm:text-5xl">
            Company <span className="text-coral">Files.</span>
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-choc/75">
            Simpan perusahaan incaran, kumpulkan informasi penting, dan lakukan riset sebelum melamar.
          </p>
          <div className="mt-5 flex items-center gap-3">
            <span className="rounded-xl border-2 border-choc bg-paper px-4 py-2 text-sm font-extrabold text-choc">
              {rows.length} companies saved
            </span>
            <span className="text-2xl">✦</span>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-choc/45"
            size={17}
          />
          <input
            className="input w-full pl-11"
            placeholder="Cari perusahaan, industri, atau lokasi..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Cari perusahaan"
          />
        </div>
        <button
          className="btn-primary flex items-center justify-center gap-2"
          onClick={() => {
            setErr("");
            setForm({ ...EMPTY_FORM });
          }}
        >
          <Plus size={17} /> Tambah perusahaan
        </button>
      </div>

      {err && !form && (
        <p
          role="alert"
          className="rounded-xl border-2 border-coral bg-coral/10 p-3 text-sm text-choc"
        >
          {err}
        </p>
      )}

      {loading ? (
        <Win title="company_directory.exe">
          <p className="py-8 text-center text-sm text-choc/55">
            Memuat data perusahaan...
          </p>
        </Win>
      ) : shown.length === 0 ? (
        <Win title="company_directory.exe">
          <Empty
            text={
              q
                ? "Tidak ada perusahaan yang cocok dengan pencarianmu."
                : "Belum ada perusahaan. Mulai kumpulkan daftar perusahaan incaranmu!"
            }
          />
        </Win>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((c, index) => (
            <article
              key={c.id}
              className={`group relative overflow-hidden rounded-2xl border-2 border-choc p-5 shadow-[4px_4px_0px_#49352c] transition-all duration-200 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#49352c] ${
                ["bg-paper", "bg-bubble/30", "bg-meadow/25"][index % 3]
              }`}
            >
              <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full border-2 border-choc/10" />

              <div className="relative flex items-start gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-choc bg-white">
                  {c.logo_url ? (
                    <img
                      src={c.logo_url}
                      alt={`${c.name} logo`}
                      className="h-full w-full object-contain p-1"
                    />
                  ) : (
                    <Building2 size={25} className="text-choc/60" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="break-words font-head text-lg font-extrabold text-choc">
                    {c.name}
                  </h2>
                  <p className="mt-0.5 text-xs font-semibold text-choc/60">
                    {c.industry || "Industry not specified"}
                  </p>
                </div>

                <span className="rounded-lg bg-butter px-2 py-1 text-xs font-bold text-choc">
                  #{String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="mt-4 space-y-2 text-sm text-choc/75">
                {c.location && (
                  <p className="flex items-center gap-2">
                    <MapPin size={14} className="shrink-0" />
                    {c.location}
                  </p>
                )}

                {c.website && (
                  <a
                    href={c.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 break-all underline decoration-dotted underline-offset-4 hover:text-coral"
                  >
                    <Globe size={14} className="shrink-0" />
                    Website
                    <ExternalLink size={11} />
                  </a>
                )}

                {c.career_page && (
                  <a
                    href={c.career_page}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 underline decoration-dotted underline-offset-4 hover:text-coral"
                  >
                    <BriefcaseBusiness size={14} />
                    Career page
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>

              {c.description && (
                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-choc/80">
                  {c.description}
                </p>
              )}

              {c.research_notes && (
                <div className="mt-4 rounded-xl border border-choc/15 bg-white/60 p-3">
                  <p className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-choc/50">
                    Research notes
                  </p>
                  <p className="line-clamp-3 whitespace-pre-wrap text-xs leading-relaxed text-choc/75">
                    {c.research_notes}
                  </p>
                </div>
              )}

              <div className="mt-5 flex justify-end gap-2 border-t border-choc/15 pt-3">
                <button
                  className="btn-ghost flex items-center gap-1.5 !px-3 !py-2 text-xs"
                  onClick={() => {
                    setErr("");
                    setForm({
                      id: c.id,
                      name: c.name,
                      industry: c.industry || "",
                      location: c.location || "",
                      website: c.website || "",
                      logo_url: c.logo_url || "",
                      career_page: c.career_page || "",
                      description: c.description || "",
                      research_notes: c.research_notes || "",
                    });
                  }}
                >
                  <Pencil size={13} /> Edit
                </button>

                <button
                  className="btn-ghost flex items-center gap-1.5 !px-3 !py-2 text-xs text-coral"
                  onClick={() => del(c)}
                >
                  <Trash2 size={13} /> Hapus
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {form && (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-choc/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form onSubmit={save} className="my-auto w-full max-w-xl">
            <Win title={form.id ? "edit_company.exe" : "new_company.exe"}>
              <div className="mb-5 flex items-start justify-between">
                <div>
                  <h2 className="font-head text-2xl font-extrabold text-choc">
                    {form.id ? "Edit company" : "New company"}
                  </h2>
                  <p className="mt-1 text-xs text-choc/60">
                    Lengkapi informasi perusahaan incaranmu.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setForm(null);
                    setErr("");
                  }}
                  className="rounded-lg p-2 hover:bg-coral/20"
                  aria-label="Tutup"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs font-bold text-choc sm:col-span-2">
                  Nama perusahaan *
                  <input
                    className="input w-full"
                    placeholder="Contoh: Google"
                    required
                    {...field("name")}
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-choc">
                  Industri
                  <input
                    className="input w-full"
                    placeholder="Technology, Finance..."
                    {...field("industry")}
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-choc">
                  Lokasi
                  <input
                    className="input w-full"
                    placeholder="Jakarta, Indonesia"
                    {...field("location")}
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-choc sm:col-span-2">
                  Website
                  <input
                    className="input w-full"
                    placeholder="https://example.com"
                    {...field("website")}
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-choc sm:col-span-2">
                  Career page
                  <input
                    className="input w-full"
                    placeholder="https://example.com/careers"
                    {...field("career_page")}
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-choc sm:col-span-2">
                  Logo URL
                  <input
                    className="input w-full"
                    placeholder="https://example.com/logo.png"
                    {...field("logo_url")}
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-choc sm:col-span-2">
                  Deskripsi perusahaan
                  <textarea
                    className="input w-full"
                    rows={3}
                    placeholder="Tentang perusahaan..."
                    {...field("description")}
                  />
                </label>

                <label className="space-y-1 text-xs font-bold text-choc sm:col-span-2">
                  Catatan riset
                  <textarea
                    className="input w-full"
                    rows={4}
                    placeholder="Budaya kerja, benefit, proses rekrutmen..."
                    {...field("research_notes")}
                  />
                </label>
              </div>

              {err && (
                <p
                  role="alert"
                  className="mt-3 rounded-xl bg-coral/15 p-3 text-sm text-choc"
                >
                  {err}
                </p>
              )}

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setForm(null);
                    setErr("");
                  }}
                  disabled={saving}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={saving}
                >
                  {saving ? "Menyimpan..." : "Simpan perusahaan"}
                </button>
              </div>
            </Win>
          </form>
        </div>
      )}
    </div>
  );
}
