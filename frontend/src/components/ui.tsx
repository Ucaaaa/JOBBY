
import { ReactNode } from "react";
import { STATUS_COLOR } from "../api";
import { Sparkles, Inbox } from "lucide-react";

const HEADER_STYLES = [
  "bg-[#D8EFFB]",
  "bg-[#FFF0BD]",
  "bg-[#FCE1E4]",
  "bg-[#E0F2E4]",
  "bg-[#EDE5FA]",
];

export function Win({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const headerStyle =
    HEADER_STYLES[
      title.split("").reduce((total, char) => total + char.charCodeAt(0), 0) %
        HEADER_STYLES.length
    ];

  return (
    <section
      className={`group overflow-hidden rounded-[22px] border border-[#E5DCCE] bg-white shadow-[3px_4px_0_rgba(53,51,59,0.09)] transition-all duration-200 hover:shadow-[5px_7px_0_rgba(53,51,59,0.1)] ${className}`}
    >
      <header
        className={`flex min-h-[46px] items-center gap-2 border-b border-[#E9DFD2] px-4 py-2.5 ${headerStyle}`}
      >
        <span className="h-3 w-3 rounded-full border border-[#35333B]/10 bg-[#F29AA5] shadow-sm" />
        <span className="h-3 w-3 rounded-full border border-[#35333B]/10 bg-[#F8DF83] shadow-sm" />
        <span className="h-3 w-3 rounded-full border border-[#35333B]/10 bg-[#A9D8B5] shadow-sm" />

        <h2 className="ml-2 flex-1 truncate font-head text-[13px] font-extrabold tracking-tight text-[#51483F]">
          {title}
        </h2>

        <Sparkles
          size={14}
          className="shrink-0 text-[#9C8875] transition-transform duration-300 group-hover:rotate-12"
        />
      </header>

      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

export const Badge = ({ status }: { status: string }) => {
  const normalizedStatus = status.toLowerCase();

  const fallbackStyles =
    "border-[#E9DFD2] bg-[#F5F0E9] text-[#74675D]";

  const statusStyles =
    STATUS_COLOR[status] || STATUS_COLOR[normalizedStatus] || fallbackStyles;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-transparent px-3 py-1 text-[11px] font-extrabold tracking-wide ${statusStyles}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
};

export const Empty = ({ text }: { text: string }) => (
  <div className="flex flex-col items-center justify-center gap-2 px-4 py-9 text-center">
    <div className="relative grid h-14 w-14 place-items-center rounded-[20px] bg-[#FFF0BD] text-[#74513F]">
      <Inbox size={24} strokeWidth={1.8} />
      <span className="absolute -right-1 -top-1 text-sm text-[#F29AA5]">
        ✦
      </span>
    </div>

    <p className="max-w-xs text-sm font-semibold text-[#74675D]">{text}</p>
    <span className="text-[11px] font-medium text-[#B1A496]">
      Your next step starts here.
    </span>
  </div>
);
