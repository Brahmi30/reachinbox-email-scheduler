import { Clock3, Users, ShieldCheck } from "lucide-react";

interface LoginProps {
  onGoogleLogin: () => void;
}

function Login({ onGoogleLogin }: LoginProps) {
  return (
    <div className="flex min-h-screen">
      <section className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-[#14172b] p-12 lg:flex">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="absolute -bottom-32 left-10 h-96 w-96 rounded-full bg-fuchsia-500/20 blur-3xl" />

        <div className="relative flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 font-extrabold text-white">
            RI
          </div>
          <span className="text-xl font-bold text-white">ReachInbox</span>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white">
            Write once. Send at the right time.
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-300">
            Schedule emails to one person or a whole list, space them out, and
            keep every message on track.
          </p>

          <ul className="mt-8 space-y-4 text-sm text-slate-200">
            <li className="flex items-center gap-3">
              <Clock3 size={18} className="text-indigo-300" />
              Pick the exact date and time for each email
            </li>
            <li className="flex items-center gap-3">
              <Users size={18} className="text-indigo-300" />
              Upload a list and send with a delay between emails
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck size={18} className="text-indigo-300" />
              Hourly limits keep your sending safe
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">
          Built by Konada Brahmi
        </p>
      </section>

      <section className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Welcome back
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Sign in to schedule and track your emails.
          </p>

          <button
            onClick={onGoogleLogin}
            className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
          >
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
              <path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.9-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z" />
              <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
            </svg>
            Sign in with Google
          </button>

          <p className="mt-6 text-center text-xs text-slate-400">
            The first load can take up to a minute while the server wakes up.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;
