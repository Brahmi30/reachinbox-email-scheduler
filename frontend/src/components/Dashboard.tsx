import { useEffect, useState } from "react";
import { Clock3, CheckCircle2, Search, RotateCw, Inbox } from "lucide-react";
import Sidebar from "./Sidebar";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

interface Email {
  to: string;
  time?: string;
  subject: string;
  preview: string;
  body?: string;
}

interface ElasticsearchEmail {
  id: number;
  to: string;
  subject: string;
  body: string;
  scheduledAt: string;
  status: string;
  createdAt: string;
}

interface DashboardProps {
  onCompose: () => void;
  onEmailClick: (email: Email) => void;
  scheduledEmails: Email[];
}

const sentEmails: Email[] = [
  {
    to: "Mohan Mantri",
    subject: "Re: Project Update",
    preview: "Thanks for the update, Mohan. Looks good!",
    body: "Thanks for the update, Mohan. Looks good!",
  },
  {
    to: "Mohan",
    subject: "Issue with login",
    preview: "I am having trouble logging in to the dashboard...",
    body: "I am having trouble logging in to the dashboard...",
  },
];

const avatarColors = [
  "bg-indigo-100 text-indigo-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",
];

function Dashboard({ onCompose, onEmailClick, scheduledEmails }: DashboardProps) {
  const [activePage, setActivePage] = useState<"scheduled" | "sent">("scheduled");
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<Email[] | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);

  const isScheduled = activePage === "scheduled";

  // Search Elasticsearch whenever the user types.
  useEffect(() => {
    const searchValue = search.trim();

    if (!searchValue) {
      setSearchResults(null);
      setSearchLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setSearchLoading(true);

        const response = await fetch(
          `${API_URL}/api/emails/search?q=${encodeURIComponent(searchValue)}`
        );

        if (!response.ok) throw new Error("Search failed");

        const results: ElasticsearchEmail[] = await response.json();

        setSearchResults(
          results.map((email) => ({
            to: email.to,
            time: new Date(email.scheduledAt).toLocaleString(),
            subject: email.subject,
            preview:
              email.body.length > 60 ? email.body.slice(0, 60) + "..." : email.body,
            body: email.body,
          }))
        );
      } catch (error) {
        console.error("Elasticsearch search error:", error);
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  const displayedScheduled =
    searchResults !== null ? searchResults : scheduledEmails;

  const displayedSent = search.trim()
    ? sentEmails.filter((email) => {
        const value = search.toLowerCase();
        return (
          email.to.toLowerCase().includes(value) ||
          email.subject.toLowerCase().includes(value) ||
          email.preview.toLowerCase().includes(value)
        );
      })
    : sentEmails;

  const list = isScheduled ? displayedScheduled : displayedSent;

  const handleRefresh = () => {
    setSearch("");
    setSearchResults(null);
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar
        active={activePage}
        onSelect={setActivePage}
        onCompose={onCompose}
        scheduledCount={scheduledEmails.length}
        sentCount={sentEmails.length}
      />

      <main className="min-w-0 flex-1 px-5 py-6 md:px-10 md:py-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                {isScheduled ? "Scheduled emails" : "Sent emails"}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {isScheduled
                  ? "Emails waiting for their send time."
                  : "Emails that have already gone out."}
              </p>
            </div>
            <button
              onClick={onCompose}
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 md:hidden"
            >
              Compose
            </button>
          </div>

          <div className="mb-5 flex items-center gap-3">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm focus-within:border-indigo-400">
              <Search size={16} className="text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by recipient, subject or message"
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
              {searchLoading && (
                <span className="text-xs text-slate-400">Searching...</span>
              )}
            </div>
            <button
              onClick={handleRefresh}
              aria-label="Clear search"
              className="rounded-xl border border-slate-200 bg-white p-3 text-slate-500 shadow-sm transition hover:text-indigo-600"
            >
              <RotateCw size={16} />
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {list.map((email, index) => (
              <button
                key={index}
                onClick={() => onEmailClick(email)}
                className="flex w-full items-center gap-4 border-b border-slate-100 px-5 py-4 text-left transition last:border-b-0 hover:bg-indigo-50/40"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    avatarColors[index % avatarColors.length]
                  }`}
                >
                  {email.to.trim().charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {email.to}
                    </p>
                    {isScheduled ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                        <Clock3 size={11} />
                        {email.time}
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-700">
                        <CheckCircle2 size={11} />
                        Sent
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-sm text-slate-600">
                    <span className="font-medium text-slate-800">
                      {email.subject}
                    </span>
                    <span className="text-slate-400"> - {email.preview}</span>
                  </p>
                </div>
              </button>
            ))}

            {list.length === 0 && (
              <div className="flex flex-col items-center px-6 py-16 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <Inbox size={22} />
                </div>
                <p className="text-sm font-semibold text-slate-700">
                  {search.trim()
                    ? "No emails match your search"
                    : isScheduled
                    ? "Nothing scheduled yet"
                    : "No sent emails yet"}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {search.trim()
                    ? "Try a different word or clear the search."
                    : "Click Compose email to schedule your first one."}
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
