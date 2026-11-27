import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  BriefcaseBusiness,
  SlidersHorizontal,
  X,
  ArrowUpDown,
  MapPin,
  CalendarDays,
  ExternalLink,
} from "lucide-react";
import { api, STATUSES } from "../api";
import { Badge, Empty, Win } from "../components/ui";

const EMPTY = {
  company_name: "",
  position: "",
  location: "",
  employment_type: "Full-time",
  work_arrangement: "On-site",
  status: "Applied",
  applied_date: "",
  deadline: "",
  job_url: "",
};

export default function Applications() {
  const [rows, setRows] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("desc");
  const [form, setForm] = useState<any | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    const q = new URLSearchParams({
      sort,
      ...(search && { search }),
      ...(status && { status }),
    });

    setLoading(true);

    api("/applications?" + q)
      .then((d) => setRows(d.applications || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [search, status, sort]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("new")) {
      setForm({ ...EMPTY });
    }
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const { id, ...body } = form;

      await api(id ? `/applications/${id}` : "/applications", {
        method: id ? "PUT" : "POST",
        body,
      });

      setForm(null);
      load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (application: any) => {
    if (
      !window.confirm(
        `Hapus lamaran ${application.position} di ${application.company_name}? Riwayat statusnya ikut terhapus.`,
      )
    ) {
      return;
    }

    setError("");

    try {
      await api(`/applications/${application.id}`, {
        method: "DELETE",
      });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const changeStatus = async (application: any, nextStatus: string) => {
    setError("");

    try {
      await api(`/applications/${application.id}/status`, {
        method: "PUT",
        body: { status: nextStatus },
      });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const field = (key: string) => ({
    value: form?.[key] ?? "",
    onChange: (e: React.ChangeEvent<any>) =>
      setForm({ ...form, [key]: e.target.value }),
  });

  const closeForm = () => {
    setForm(null);
    setError("");
  };

  return (
    <div className="space-y-6 pb-8">
      <section className="relative overflow-hidden rounded-[2rem] border-2 border-choc bg-[#FFF0C2] p-6 shadow-[5px_5px_0px_#49372E] md:p-8">
        <div className="pointer-events-none absolute -right-5 -top-8 rotate-12 text-8xl text-amber-700/10">
          ✳
        </div>

        <div className="relative z-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-choc/15 bg-white/60 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-choc">
              <BriefcaseBusiness size={13} />
              Your opportunity log
            </span>
            <h1 className="font-head text-3xl font-extrabold text-choc md:text-5xl">
              My Applications
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-choc/65">
              Semua peluang kariermu, tersimpan rapi dalam satu tempat.
              No more lost tabs and forgotten applications.
            </p>
          </div>

          <button
            className="btn-primary inline-flex items-center gap-2"
            onClick={() => {
              setError("");
              setForm({ ...EMPTY });
            }}
          >
            <Plus size={17} />
            Tambah lamaran
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border-2 border-choc/50 bg-sky-soft p-4">
          <p className="text-xs font-bold text-choc/65">Total ditampilkan</p>
          <p className="mt-1 font-head text-3xl font-extrabold text-choc">
            {rows.length}
          </p>
        </div>
        <div className="rounded-2xl border-2 border-choc/50 bg-meadow/50 p-4">
          <p className="text-xs font-bold text-choc/65">Sedang diproses</p>
          <p className="mt-1 font-head text-3xl font-extrabold text-choc">
            {rows.filter((row) =>
              ["Applied", "Screening", "Assessment Test", "Interview"].includes(
                row.status,
              ),
            ).length}
          </p>
        </div>
        <div className="col-span-2 rounded-2xl border-2 border-choc/50 bg-lav p-4 sm:col-span-1">
          <p className="text-xs font-bold text-choc/65">Accepted</p>
          <p className="mt-1 font-head text-3xl font-extrabold text-choc">
            {rows.filter((row) => row.status === "Accepted").length}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border-2 border-choc/60 bg-white/75 p-4 shadow-[3px_3px_0px_#49372E]">
        <div className="mb-3 flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-choc" />
          <p className="text-sm font-extrabold text-choc">Find your application</p>
        </div>

        <div className="flex flex-col gap-3 md:flex-row">
          <label className="relative min-w-[180px] flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-choc/45"
            />
            <input
              className="input pl-10"
              placeholder="Cari perusahaan atau posisi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Cari lamaran"
            />
            {search && (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-choc/45 hover:text-choc"
              >
                <X size={15} />
              </button>
            )}
          </label>

          <label className="flex min-w-[160px] items-center gap-2">
            <span className="text-xs font-bold text-choc/60">Status</span>
            <select
              className="input flex-1"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter status"
            >
              <option value="">Semua status</option>
              {STATUSES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label className="flex min-w-[145px] items-center gap-2">
            <ArrowUpDown size={15} className="shrink-0 text-choc/60" />
            <select
              className="input flex-1"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Urutkan lamaran"
            >
              <option value="desc">Terbaru</option>
              <option value="asc">Terlama</option>
            </select>
          </label>
        </div>
      </section>

      {error && !form && (
        <p
          role="alert"
          className="rounded-xl border border-rose-300 bg-bubble/40 p-3 text-sm text-rose-900"
        >
          {error}
        </p>
      )}

      <Win title="application_database.exe">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-head text-lg font-extrabold text-choc">
              Application list
            </p>
            <p className="text-xs text-choc/55">
              {rows.length} lamaran ditemukan
            </p>
          </div>
          <span className="rounded-full bg-sky-soft px-3 py-1 text-[10px] font-bold text-sky-800">
            LIVE DATABASE
          </span>
        </div>

        {loading ? (
          <Empty text="Memuat daftar lamaran…" />
        ) : rows.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-choc/20 bg-[#FFFDF7] p-8 text-center">
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-butter text-choc">
              <BriefcaseBusiness size={25} />
            </div>
            <p className="font-head text-lg font-extrabold text-choc">
              Belum ada lamaran
            </p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-choc/55">
              {search || status
                ? "Tidak ada lamaran yang cocok dengan filter. Coba ubah kata kunci atau status."
                : "Mulai catat peluang karier pertamamu agar semua proses seleksi lebih mudah dipantau."}
            </p>
            {!search && !status && (
              <button
                className="btn-primary mt-4 inline-flex items-center gap-2"
                onClick={() => setForm({ ...EMPTY })}
              >
                <Plus size={15} />
                Tambah lamaran
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map((application, index) => (
              <article
                key={application.id}
                className="group rounded-2xl border-2 border-choc/15 bg-[#FFFDF7] p-4 transition hover:-translate-y-0.5 hover:border-choc/50 hover:shadow-[3px_3px_0px_#49372E]"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div
                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-choc ${
                      ["bg-sky-soft", "bg-butter", "bg-lav", "bg-meadow/60"][
                        index % 4
                      ]
                    }`}
                  >
                    <BriefcaseBusiness size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-head text-base font-extrabold text-choc">
                        {application.position}
                      </h3>
                      <Badge status={application.status} />
                    </div>

                    <p className="mt-1 text-sm font-semibold text-choc/75">
                      {application.company_name}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-choc/55">
                      {application.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} />
                          {application.location}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={12} />
                        {application.applied_date || "Tanggal belum diisi"}
                      </span>
                      {application.employment_type && (
                        <span>{application.employment_type}</span>
                      )}
                      {application.work_arrangement && (
                        <span>{application.work_arrangement}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <select
                      className="input min-w-[125px] !py-2 text-xs"
                      value={application.status}
                      onChange={(e) =>
                        changeStatus(application, e.target.value)
                      }
                      aria-label={`Ubah status ${application.position}`}
                    >
                      {STATUSES.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>

                    {application.job_url && (
                      <a
                        href={application.job_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-ghost !px-3"
                        aria-label="Buka URL lowongan"
                      >
                        <ExternalLink size={15} />
                      </a>
                    )}

                    <button
                      className="btn-ghost !px-3"
                      aria-label={`Edit ${application.position}`}
                      onClick={() => {
                        setError("");
                        setForm({ ...EMPTY, ...application });
                      }}
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      className="btn-ghost !px-3"
                      aria-label={`Hapus ${application.position}`}
                      onClick={() => remove(application)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Win>

      {form && (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-cocoa/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="application-form-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <form onSubmit={save} className="my-auto w-full max-w-2xl">
            <div className="overflow-hidden rounded-[1.75rem] border-2 border-choc bg-[#FFFDF7] shadow-[7px_7px_0px_#49372E]">
              <div className="flex items-start justify-between gap-3 border-b-2 border-choc/10 bg-butter p-5">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-choc/55">
                    Application editor
                  </p>
                  <h2
                    id="application-form-title"
                    className="mt-1 font-head text-2xl font-extrabold text-choc"
                  >
                    {form.id ? "Edit lamaran" : "Lamaran baru"}
                  </h2>
                  <p className="mt-1 text-xs text-choc/60">
                    Simpan detail peluang kariermu di sini.
                  </p>
                </div>
                <button
                  type="button"
                  className="rounded-xl border border-choc/20 bg-white/60 p-2 text-choc hover:bg-white"
                  onClick={closeForm}
                  aria-label="Tutup formulir"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid gap-4 p-5 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-bold text-choc">
                  Nama perusahaan *
                  <input
                    className="input"
                    placeholder="Contoh: Google"
                    required
                    {...field("company_name")}
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-choc">
                  Posisi *
                  <input
                    className="input"
                    placeholder="Contoh: Data Analyst Intern"
                    required
                    {...field("position")}
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-choc">
                  Lokasi
                  <input
                    className="input"
                    placeholder="Contoh: Jakarta"
                    {...field("location")}
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-choc">
                  Tipe pekerjaan
                  <select className="input" {...field("employment_type")}>
                    {[
                      "Full-time",
                      "Part-time",
                      "Internship",
                      "Contract",
                      "Freelance",
                    ].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5 text-xs font-bold text-choc">
                  Sistem kerja
                  <select className="input" {...field("work_arrangement")}>
                    {["On-site", "Hybrid", "Remote"].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5 text-xs font-bold text-choc">
                  Status lamaran
                  <select className="input" {...field("status")}>
                    {STATUSES.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5 text-xs font-bold text-choc">
                  Tanggal melamar
                  <input
                    type="date"
                    className="input"
                    {...field("applied_date")}
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-choc">
                  Deadline
                  <input
                    type="date"
                    className="input"
                    {...field("deadline")}
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-choc sm:col-span-2">
                  URL lowongan
                  <input
                    type="url"
                    className="input"
                    placeholder="https://..."
                    {...field("job_url")}
                  />
                </label>
              </div>

              {error && (
                <p
                  role="alert"
                  className="mx-5 rounded-xl border border-rose-300 bg-bubble/40 p-3 text-sm text-rose-900"
                >
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2 border-t border-choc/10 p-5">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn-primary inline-flex items-center gap-2"
                  disabled={saving}
                >
                  <Plus size={15} />
                  {saving ? "Menyimpan..." : "Simpan lamaran"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}