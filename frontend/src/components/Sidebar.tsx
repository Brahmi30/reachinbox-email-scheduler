import { Clock3, Send, PenSquare } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Tab = "scheduled" | "sent";

interface SidebarProps {
  active?: Tab;
  onSelect?: (tab: Tab) => void;
  onCompose?: () => void;
  scheduledCount?: number;
  sentCount?: number;
}

function Sidebar({
  active,
  onSelect,
  onCompose,
  scheduledCount,
  sentCount,
}: SidebarProps) {
  const item = (
    tab: Tab,
    label: string,
    Icon: LucideIcon,
    count?: number
  ) => (
    <button
      onClick={() => onSelect?.(tab)}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
        active === tab
          ? "bg-white/10 text-white"
          : "text-slate-400 hover:bg-white/5 hover:text-white"
      }`}
    >
      <Icon size={17} />
      {label}
      {count !== undefined && (
        <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-300">
          {count}
        </span>
      )}
    </button>
  );

  return (
    <aside className="hidden w-64 shrink-0 flex-col bg-[#14172b] p-5 md:flex">
      <div className="mb-8 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500 text-sm font-extrabold text-white">
          RI
        </div>
        <span className="text-lg font-bold tracking-tight text-white">
          ReachInbox
        </span>
      </div>

      <button
        onClick={onCompose}
        className="mb-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-900/40 transition hover:bg-indigo-400"
      >
        <PenSquare size={16} />
        Compose email
      </button>

      <nav className="space-y-1">
        {item("scheduled", "Scheduled", Clock3, scheduledCount)}
        {item("sent", "Sent", Send, sentCount)}
      </nav>

      <div className="mt-auto flex items-center gap-3 rounded-xl bg-white/5 p-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-fuchsia-400 text-xs font-bold text-white">
          KB
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            Konada Brahmi
          </p>
          <p className="truncate text-xs text-slate-400">
            Konada.brahmi@domain.io
          </p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
