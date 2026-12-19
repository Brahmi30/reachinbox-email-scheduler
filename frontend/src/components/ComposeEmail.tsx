import { useState } from "react";
import { ArrowLeft, Clock3, Upload, X, CalendarClock } from "lucide-react";
import Sidebar from "./Sidebar";

interface ComposeEmailProps {
  onBack: () => void;
  onSchedule: (data: {
    to: string;
    subject: string;
    body: string;
    scheduledAt: string;
    delaySeconds: number;
    hourlyLimit: number;
  }) => void;
}

const presets = [
  { hour: 9, label: "Tomorrow, 9 AM" },
  { hour: 10, label: "Tomorrow, 10 AM" },
  { hour: 11, label: "Tomorrow, 11 AM" },
  { hour: 15, label: "Tomorrow, 3 PM" },
];

function ComposeEmail({ onBack, onSchedule }: ComposeEmailProps) {
  const [showSchedule, setShowSchedule] = useState(false);
  const [selectedTime, setSelectedTime] = useState("");
  const [customDate, setCustomDate] = useState("");
  const [customTime, setCustomTime] = useState("");

  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [delaySeconds, setDelaySeconds] = useState(2);
  const [hourlyLimit, setHourlyLimit] = useState(50);
  const [emails, setEmails] = useState<string[]>([]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const foundEmails =
        text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
      const uniqueEmails = [...new Set(foundEmails)];
      setEmails(uniqueEmails);
      setTo(uniqueEmails.join(", "));
    };
    reader.readAsText(file);
  };

  const setPresetTime = (hour: number) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(hour, 0, 0, 0);
    setSelectedTime(tomorrow.toISOString());
    setCustomDate("");
    setCustomTime("");
  };

  const handleSchedule = () => {
    let scheduledAt = selectedTime;

    if (customDate && customTime) {
      scheduledAt = new Date(`${customDate}T${customTime}`).toISOString();
    }

    if (!scheduledAt) {
      alert("Please select a date and time.");
      return;
    }
    if (!to.trim()) {
      alert("Please enter a recipient email.");
      return;
    }
    if (!subject.trim()) {
      alert("Please enter a subject.");
      return;
    }
    if (!body.trim()) {
      alert("Please write your email.");
      return;
    }

    onSchedule({ to, subject, body, scheduledAt, delaySeconds, hourlyLimit });
    setShowSchedule(false);
  };

  const field =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100";
  const label = "mb-1.5 block text-sm font-semibold text-slate-700";

  return (
    <div className="flex min-h-screen">
      <Sidebar onSelect={onBack} onCompose={() => {}} />

      <main className="min-w-0 flex-1 px-5 py-6 md:px-10 md:py-8">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex items-center gap-3">
            <button
              onClick={onBack}
              aria-label="Back to dashboard"
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition hover:text-indigo-600"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Compose email
              </h1>
              <p className="text-sm text-slate-500">
                Write it now and pick when it goes out.
              </p>
            </div>
          </div>

          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700">To</label>
                <label className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-500">
                  <Upload size={14} />
                  Upload list (.csv or .txt)
                  <input
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                className={field}
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="recipient@example.com, another@example.com"
              />
              {emails.length > 0 && (
                <p className="mt-2 text-xs font-medium text-emerald-700">
                  {emails.length} email{emails.length !== 1 ? "s" : ""} found in your list
                </p>
              )}
            </div>

            <div>
              <label className={label}>Subject</label>
              <input
                className={field}
                placeholder="What is this email about?"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Delay between emails (seconds)</label>
                <input
                  type="number"
                  min="0"
                  value={delaySeconds}
                  onChange={(e) => setDelaySeconds(Number(e.target.value))}
                  className={field}
                />
              </div>
              <div>
                <label className={label}>Hourly limit (emails)</label>
                <input
                  type="number"
                  min="1"
                  value={hourlyLimit}
                  onChange={(e) => setHourlyLimit(Number(e.target.value))}
                  className={field}
                />
              </div>
            </div>

            <div>
              <label className={label}>Message</label>
              <textarea
                className={`${field} h-64 resize-none leading-relaxed`}
                placeholder="Write your email..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <button
                onClick={onBack}
                className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowSchedule(true)}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-500"
              >
                <Clock3 size={16} />
                Choose send time
              </button>
            </div>
          </div>
        </div>
      </main>

      {showSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/50"
            onClick={() => setShowSchedule(false)}
          />

          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock size={20} className="text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900">Send later</h2>
              </div>
              <button
                onClick={() => setShowSchedule(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mb-2 text-sm font-semibold text-slate-700">Quick picks</p>
            <div className="grid grid-cols-2 gap-2">
              {presets.map((p) => {
                const active =
                  selectedTime && new Date(selectedTime).getHours() === p.hour;
                return (
                  <button
                    key={p.hour}
                    onClick={() => setPresetTime(p.hour)}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <p className="mb-2 mt-5 text-sm font-semibold text-slate-700">
              Or pick your own
            </p>
            <div className="flex gap-2">
              <input
                type="date"
                value={customDate}
                className={field}
                onChange={(e) => {
                  setCustomDate(e.target.value);
                  setSelectedTime("");
                }}
              />
              <input
                type="time"
                value={customTime}
                className={`${field} w-36`}
                onChange={(e) => {
                  setCustomTime(e.target.value);
                  setSelectedTime("");
                }}
              />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowSchedule(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                disabled={!selectedTime && !(customDate && customTime)}
                onClick={handleSchedule}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-40"
              >
                Schedule email
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ComposeEmail;
