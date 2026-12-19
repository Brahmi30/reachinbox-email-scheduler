import { useState } from "react";
import {
  ArrowLeft,
  Paperclip,
  Clock3,
  ChevronDown,
  Upload,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  Link,
  Smile,
  X,
} from "lucide-react";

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

  // ================= FILE UPLOAD =================

  const handleFileUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = (e) => {
      const text = e.target?.result as string;

      const foundEmails =
        text.match(
          /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g
        ) || [];

      const uniqueEmails = [...new Set(foundEmails)];

      setEmails(uniqueEmails);

      setTo(uniqueEmails.join(", "));
    };

    reader.readAsText(file);
  };

  // ================= PRESET TIME =================

  const setPresetTime = (hour: number) => {
    const tomorrow = new Date();

    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(hour, 0, 0, 0);

    setSelectedTime(tomorrow.toISOString());

    setCustomDate("");
    setCustomTime("");
  };

  // ================= SCHEDULE EMAIL =================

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

    onSchedule({
  to,
  subject,
  body,
  scheduledAt,
  delaySeconds,
  hourlyLimit,
});

    setShowSchedule(false);
  };

  return (
    <div className="min-h-screen bg-white flex">

      {/* ================= LEFT SIDEBAR ================= */}

      <aside className="w-[210px] shrink-0 bg-white px-[16px] pt-[25px]">

        {/* Logo */}
        <div className="mb-[20px]">
          <div className="text-[25px] font-black tracking-[-2px] text-[#161616]">
            KB
          </div>
        </div>

        {/* User */}
        <div className="h-[43px] rounded-[8px] bg-[#f4f7f5] px-[9px] flex items-center gap-[8px] mb-[8px]">

          <div className="w-[28px] h-[28px] rounded-full bg-[#d6c3b4] flex items-center justify-center">
            <span className="text-[9px] font-semibold text-white">
              KB
            </span>
          </div>

          <div className="flex-1 min-w-0">

            <p className="text-[10px] text-[#252525] truncate">
              Konada Brahmi
            </p>

            <p className="text-[7px] text-[#969a98] truncate">
              Konada.brahmi@domain.io
            </p>

          </div>

          <ChevronDown
            size={12}
            className="text-[#929693]"
          />

        </div>

        {/* Compose */}
        <button className="w-full h-[27px] rounded-full border border-[#00a83b] text-[#00a83b] text-[10px] font-medium">
          Compose
        </button>

      </aside>


      {/* ================= MAIN ================= */}

      <main className="flex-1 bg-white">

        {/* HEADER */}
        <div className="h-[58px] border-b border-[#eeeeee] px-[22px] flex items-center">

          <button
            onClick={onBack}
            className="w-[27px] h-[27px] rounded-full flex items-center justify-center hover:bg-[#f4f6f5] mr-[10px]"
          >
            <ArrowLeft size={14} />
          </button>

          <h1 className="text-[13px] font-medium text-[#252525]">
            Compose New Email
          </h1>

          <div className="ml-auto flex items-center gap-[15px]">

            <button className="text-[#777]">
              <Paperclip size={15} />
            </button>

            <button
              onClick={() => setShowSchedule(true)}
              className="text-[#777]"
            >
              <Clock3 size={15} />
            </button>

            <button
              onClick={() => setShowSchedule(true)}
              className="h-[29px] px-[15px] rounded-[6px] bg-[#00a83b] text-white text-[9px] font-medium"
            >
              Send Later
            </button>

          </div>

        </div>


        {/* ================= EMAIL FORM ================= */}

        <div className="px-[27px] pt-[18px] max-w-[820px]">

          {/* FROM */}
          <div className="min-h-[42px] border-b border-[#eeeeee] flex items-center">

            <span className="w-[55px] text-[10px] text-[#8d928f]">
              From
            </span>

            <button className="flex items-center gap-[5px] text-[10px] text-[#333]">
              Konada.brahmi@domain.io
              <ChevronDown size={10} />
            </button>

          </div>


          {/* TO */}
          <div className="min-h-[52px] border-b border-[#eeeeee] flex items-center">

            <span className="w-[55px] text-[10px] text-[#8d928f]">
              To
            </span>

            <div className="flex items-center gap-[5px] flex-1 flex-wrap">

              {emails.slice(0, 3).map((email) => (
                <span
                  key={email}
                  className="h-[23px] px-[9px] rounded-full bg-[#e4f5eb] text-[#13883d] text-[8px] flex items-center"
                >
                  {email}
                </span>
              ))}

              {emails.length > 3 && (
                <span className="h-[23px] px-[9px] rounded-full bg-[#e4f5eb] text-[#13883d] text-[8px] flex items-center">
                  +{emails.length - 3}
                </span>
              )}

              <input
                className="flex-1 min-w-[70px] outline-none text-[10px]"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder={
                  emails.length === 0
                    ? "recipient@example.com"
                    : ""
                }
              />

            </div>


            {/* Upload List */}
            <label className="flex items-center gap-[4px] text-[#00a83b] text-[9px] cursor-pointer">

              <Upload size={11} />

              Upload List

              <input
                type="file"
                accept=".csv,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />

            </label>

          </div>


          {/* DETECTED EMAIL COUNT */}
          {emails.length > 0 && (
            <div className="h-[30px] flex items-center">
              <span className="text-[8px] text-[#777]">
                {emails.length} email
                {emails.length !== 1 ? "s" : ""} detected
              </span>
            </div>
          )}


          {/* SUBJECT */}
          <div className="min-h-[43px] border-b border-[#eeeeee] flex items-center">

            <span className="w-[55px] text-[10px] text-[#8d928f]">
              Subject
            </span>

            <input
              className="flex-1 outline-none text-[10px] text-[#333]"
              placeholder="Enter subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />

          </div>


          {/* SETTINGS */}
          <div className="min-h-[55px] border-b border-[#eeeeee] flex items-center gap-[35px]">

            {/* Delay */}
            <div className="flex items-center gap-[8px]">

              <span className="text-[9px] text-[#777]">
                Delay between 2 emails
              </span>

              <input
                type="number"
                min="0"
                value={delaySeconds}
                onChange={(e) =>
                  setDelaySeconds(Number(e.target.value))
                }
                className="w-[43px] h-[25px] border border-[#dedfdf] rounded-[5px] outline-none px-[7px] text-[9px]"
              />

              <span className="text-[8px] text-[#999]">
                sec
              </span>

            </div>


            {/* Hourly Limit */}
            <div className="flex items-center gap-[8px]">

              <span className="text-[9px] text-[#777]">
                Hourly Limit
              </span>

              <input
  type="number"
  min="1"
  value={hourlyLimit}
  onChange={(e) => setHourlyLimit(Number(e.target.value))}
  className="w-[50px] h-[25px] border border-[#dedfdf] rounded-[5px] outline-none px-[7px] text-[9px]"
/>

              <span className="text-[8px] text-[#999]">
                emails
              </span>

            </div>

          </div>


          {/* ================= EMAIL EDITOR ================= */}

          <div className="mt-[18px] border border-[#e4e6e5] rounded-[7px] overflow-hidden">

            {/* TOOLBAR */}
            <div className="h-[37px] border-b border-[#eeeeee] flex items-center px-[12px] gap-[14px]">

              <button className="text-[#777]">
                <Bold size={12} />
              </button>

              <button className="text-[#777]">
                <Italic size={12} />
              </button>

              <button className="text-[#777]">
                <Underline size={12} />
              </button>

              <div className="w-[1px] h-[15px] bg-[#e5e5e5]" />

              <button className="text-[#777]">
                <AlignLeft size={12} />
              </button>

              <button className="text-[#777]">
                <Link size={12} />
              </button>

              <button className="text-[#777]">
                <Smile size={12} />
              </button>

            </div>


            {/* BODY */}
            <textarea
              className="w-full h-[275px] resize-none outline-none p-[15px] text-[10px] leading-[1.7] text-[#333]"
              placeholder="Write your email..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />

          </div>


          {/* ATTACHMENT */}
          <div className="mt-[10px]">

            <button className="flex items-center gap-[5px] text-[9px] text-[#888]">
              <Paperclip size={11} />
              Add attachment
            </button>

          </div>

        </div>

      </main>


      {/* ================= SEND LATER POPUP ================= */}

      {showSchedule && (

        <div className="fixed inset-0 z-50 flex items-center justify-center">

          <div
            className="absolute inset-0 bg-black/20"
            onClick={() => setShowSchedule(false)}
          />


          <div className="relative w-[350px] bg-white rounded-[10px] shadow-[0_8px_30px_rgba(0,0,0,0.15)] p-[20px]">

            <div className="flex items-center justify-between mb-[18px]">

              <h2 className="text-[13px] font-medium text-[#222]">
                Send Later
              </h2>

              <button
                onClick={() => setShowSchedule(false)}
                className="text-[#999] hover:text-[#333]"
              >
                <X size={15} />
              </button>

            </div>


            <p className="text-[9px] text-[#888] mb-[7px]">
              Pick a date & time
            </p>


            <div className="space-y-[7px]">

              <button
                onClick={() => setPresetTime(9)}
                className={`w-full h-[38px] rounded-[6px] border px-[12px] text-left text-[10px] transition ${
                  selectedTime &&
                  new Date(selectedTime).getHours() === 9
                    ? "border-[#00a83b] bg-[#eaf8f0] text-[#008b35]"
                    : "border-[#eeeeee] hover:bg-[#f7f8f8]"
                }`}
              >
                Tomorrow
              </button>


              <button
                onClick={() => setPresetTime(10)}
                className={`w-full h-[38px] rounded-[6px] border px-[12px] text-left text-[10px] transition ${
                  selectedTime &&
                  new Date(selectedTime).getHours() === 10
                    ? "border-[#00a83b] bg-[#eaf8f0] text-[#008b35]"
                    : "border-[#eeeeee] hover:bg-[#f7f8f8]"
                }`}
              >
                Tomorrow 10 AM
              </button>


              <button
                onClick={() => setPresetTime(11)}
                className={`w-full h-[38px] rounded-[6px] border px-[12px] text-left text-[10px] transition ${
                  selectedTime &&
                  new Date(selectedTime).getHours() === 11
                    ? "border-[#00a83b] bg-[#eaf8f0] text-[#008b35]"
                    : "border-[#eeeeee] hover:bg-[#f7f8f8]"
                }`}
              >
                Tomorrow 11 AM
              </button>


              <button
                onClick={() => setPresetTime(15)}
                className={`w-full h-[38px] rounded-[6px] border px-[12px] text-left text-[10px] transition ${
                  selectedTime &&
                  new Date(selectedTime).getHours() === 15
                    ? "border-[#00a83b] bg-[#eaf8f0] text-[#008b35]"
                    : "border-[#eeeeee] hover:bg-[#f7f8f8]"
                }`}
              >
                Tomorrow 3 PM
              </button>

            </div>


            <div className="mt-[15px]">

              <p className="text-[9px] text-[#888] mb-[6px]">
                Or choose custom time
              </p>

              <div className="flex gap-[7px]">

                <input
                  type="date"
                  value={customDate}
                  className="flex-1 h-[32px] border border-[#dedfdf] rounded-[5px] px-[7px] text-[9px] outline-none"
                  onChange={(e) => {
                    setCustomDate(e.target.value);
                    setSelectedTime("");
                  }}
                />

                <input
                  type="time"
                  value={customTime}
                  className="w-[100px] h-[32px] border border-[#dedfdf] rounded-[5px] px-[7px] text-[9px] outline-none"
                  onChange={(e) => {
                    setCustomTime(e.target.value);
                    setSelectedTime("");
                  }}
                />

              </div>

            </div>


            <div className="flex justify-end gap-[8px] mt-[20px]">

              <button
                onClick={() => setShowSchedule(false)}
                className="h-[30px] px-[14px] rounded-[6px] text-[9px] text-[#777] hover:bg-[#f5f5f5]"
              >
                Cancel
              </button>


              <button
                disabled={
                  !selectedTime &&
                  !(customDate && customTime)
                }
                onClick={handleSchedule}
                className="h-[30px] px-[16px] rounded-[6px] bg-[#00a83b] text-white text-[9px] font-medium disabled:opacity-40"
              >
                Done
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default ComposeEmail;
