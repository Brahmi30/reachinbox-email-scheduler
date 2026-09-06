import { useEffect, useState } from "react";
import Dashboard from "./components/Dashboard";
import ComposeEmail from "./components/ComposeEmail";
import EmailDetail from "./components/EmailDetail";

type Page =
  | "login"
  | "dashboard"
  | "compose"
  | "detail";

interface ScheduledEmail {
  to: string;
  time: string;
  subject: string;
  preview: string;
  body?: string;
}

interface ScheduleEmailData {
  to: string;
  subject: string;
  body: string;
  scheduledAt: string;
  delaySeconds: number;
  hourlyLimit: number;
}

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";

function App() {
  const [page, setPage] =
    useState<Page>("login");

  const [selectedEmail, setSelectedEmail] =
    useState<ScheduledEmail | null>(null);

  const [scheduledEmails, setScheduledEmails] =
    useState<ScheduledEmail[]>([
      {
        to: "Mohan Mantri",
        time: "Tue 9:15:12 AM",
        subject:
          "Meeting follow-up - Scheduled",
        preview:
          "Hi Mohan, just wanted to follow up on our meeting...",
        body:
          "Hi Mohan,\n\nJust wanted to follow up on our meeting.\n\nBest,\nBrahmi",
      },
      {
        to: "Mohan",
        time: "Thu 8:15:12 PM",
        subject:
          "hey Mohan, great to meet you - you'll love it",
        preview:
          "Hi Mohan, just wanted to follow up on our meeting...",
        body:
          "Hi Mohan,\n\nGreat to meet you! You'll love it.\n\nBest,\nBrahmi",
      },
    ]);

  // Google OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(
      window.location.search
    );

    if (
      params.get("login") === "success"
    ) {
      window.history.replaceState(
        {},
        document.title,
        "/"
      );

      setPage("dashboard");
    }
  }, []);

  const handleGoogleLogin = () => {
    window.location.href =
      `${API_URL}/api/auth/google`;
  };

  const handleSchedule = async (
    data: ScheduleEmailData
  ) => {
    try {
      const response = await fetch(
        `${API_URL}/api/emails/schedule`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to schedule email"
        );
      }

      const emails =
        await response.json();

      const newEmails: ScheduledEmail[] =
        emails.map((email: any) => ({
          to: email.to_email,

          time: new Date(
            email.scheduled_at
          ).toLocaleString(),

          subject: email.subject,

          preview:
            email.body.length > 60
              ? email.body.slice(0, 60) +
                "..."
              : email.body,

          body: email.body,
        }));

      setScheduledEmails(
        (currentEmails) => [
          ...currentEmails,
          ...newEmails,
        ]
      );

      setPage("dashboard");
    } catch (error) {
      console.error(
        "Schedule error:",
        error
      );

      alert(
        "Failed to schedule email. Please try again."
      );
    }
  };

  const handleEmailClick = (
    email: any
  ) => {
    setSelectedEmail({
      to: email.to,
      time: email.time,
      subject: email.subject,
      preview: email.preview,
      body: email.body,
    });

    setPage("detail");
  };

  // LOGIN PAGE
  if (page === "login") {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
        }}
      >
        <div
          style={{
            width: "380px",
            textAlign: "center",
            padding: "40px",
            border:
              "1px solid #e5e7eb",
            borderRadius: "16px",
            boxShadow:
              "0 10px 30px rgba(0,0,0,0.08)",
          }}
        >
          <div
            style={{
              fontSize: "32px",
              fontWeight: "700",
              marginBottom: "12px",
            }}
          >
            KB
          </div>

          <h1
            style={{
              fontSize: "24px",
              fontWeight: "600",
              marginBottom: "8px",
            }}
          >
            Welcome to ReachInbox
          </h1>

          <p
            style={{
              color: "#6b7280",
              marginBottom: "30px",
            }}
          >
            Sign in to continue
          </p>

          <button
            onClick={
              handleGoogleLogin
            }
            style={{
              width: "100%",
              padding: "13px 20px",
              borderRadius: "8px",
              background: "#ffffff",
              border:
                "1px solid #d1d5db",
              cursor: "pointer",
              fontSize: "15px",
              fontWeight: "500",
            }}
          >
            🔵 Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* DASHBOARD */}
      {page === "dashboard" && (
        <Dashboard
          scheduledEmails={
            scheduledEmails
          }
          onCompose={() =>
            setPage("compose")
          }
          onEmailClick={
            handleEmailClick
          }
        />
      )}

      {/* COMPOSE */}
      {page === "compose" && (
        <ComposeEmail
          onBack={() =>
            setPage("dashboard")
          }
          onSchedule={
            handleSchedule
          }
        />
      )}

      {/* EMAIL DETAIL */}
      {page === "detail" &&
        selectedEmail && (
          <EmailDetail
            onBack={() =>
              setPage("dashboard")
            }
            email={selectedEmail}
          />
        )}
    </>
  );
}

export default App;