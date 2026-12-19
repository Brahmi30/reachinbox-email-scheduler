import { ArrowLeft, Reply, Forward } from "lucide-react";
import Sidebar from "./Sidebar";

interface EmailDetailData {
  to: string;
  time: string;
  subject: string;
  preview: string;
  body?: string;
}

interface EmailDetailProps {
  onBack: () => void;
  email: EmailDetailData;
}

function EmailDetail({ onBack, email }: EmailDetailProps) {
  return (
    <div className="flex min-h-screen">
      <Sidebar onSelect={onBack} onCompose={onBack} />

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
            <h1 className="truncate text-2xl font-extrabold tracking-tight text-slate-900">
              {email.subject}
            </h1>
          </div>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <header className="flex items-start gap-3 border-b border-slate-100 pb-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-bold text-white">
                KB
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">
                  Konada Brahmi
                  <span className="ml-2 font-normal text-slate-400">
                    &lt;Konada.brahmi@domain.io&gt;
                  </span>
                </p>
                <p className="mt-0.5 truncate text-sm text-slate-500">
                  to {email.to}
                </p>
              </div>
              {email.time && (
                <span className="ml-auto shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {email.time}
                </span>
              )}
            </header>

            <div className="py-6 text-sm leading-7 text-slate-700">
              {email.body ? (
                <div className="whitespace-pre-wrap">{email.body}</div>
              ) : (
                <>
                  <p className="mb-4">Hi {email.to},</p>
                  <p>{email.preview}</p>
                </>
              )}
            </div>

            <footer className="flex gap-3 border-t border-slate-100 pt-5">
              <button className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                <Reply size={15} />
                Reply
              </button>
              <button className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                <Forward size={15} />
                Forward
              </button>
            </footer>
          </article>
        </div>
      </main>
    </div>
  );
}

export default EmailDetail;
