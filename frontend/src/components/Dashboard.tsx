import { useEffect, useState } from "react";
import {
  Clock3,
  Send,
  Search,
  SlidersHorizontal,
  RotateCw,
  Star,
  ChevronDown,
} from "lucide-react";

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
    preview:
      "I am having trouble logging in to the dashboard...",
    body:
      "I am having trouble logging in to the dashboard...",
  },
];

function Dashboard({
  onCompose,
  onEmailClick,
  scheduledEmails,
}: DashboardProps) {
  const [activePage, setActivePage] = useState<
    "scheduled" | "sent"
  >("scheduled");

  const [search, setSearch] = useState("");

  const [searchResults, setSearchResults] =
    useState<Email[] | null>(null);

  const [searchLoading, setSearchLoading] =
    useState(false);

  const isScheduled = activePage === "scheduled";

  /*
   * Search Elasticsearch whenever the user types.
   */
  useEffect(() => {
    const searchValue = search.trim();

    /*
     * If search is empty, show the normal list.
     */
    if (!searchValue) {
      setSearchResults(null);
      setSearchLoading(false);
      return;
    }

    /*
     * Small delay so we don't call the API
     * for every single keystroke immediately.
     */
    const timer = setTimeout(async () => {
      try {
        setSearchLoading(true);

        const response = await fetch(
          `http://localhost:5000/api/emails/search?q=${encodeURIComponent(
            searchValue
          )}`
        );

        if (!response.ok) {
          throw new Error("Search failed");
        }

        const results: ElasticsearchEmail[] =
          await response.json();

        /*
         * Convert Elasticsearch data into
         * the format already used by Dashboard.
         */
        const formattedResults: Email[] =
          results.map((email) => ({
            to: email.to,
            time: new Date(
              email.scheduledAt
            ).toLocaleString(),
            subject: email.subject,
            preview:
              email.body.length > 60
                ? email.body.slice(0, 60) + "..."
                : email.body,
            body: email.body,
          }));

        setSearchResults(formattedResults);
      } catch (error) {
        console.error(
          "Elasticsearch search error:",
          error
        );

        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  /*
   * Use Elasticsearch results while searching.
   * Otherwise use the normal scheduled emails.
   */
  const displayedScheduledEmails =
    searchResults !== null
      ? searchResults
      : scheduledEmails;

  /*
   * For the Sent page, keep the existing sent
   * email data and filter it when searching.
   */
  const displayedSentEmails =
    search.trim()
      ? sentEmails.filter((email) => {
          const value =
            search.toLowerCase();

          return (
            email.to
              .toLowerCase()
              .includes(value) ||
            email.subject
              .toLowerCase()
              .includes(value) ||
            email.preview
              .toLowerCase()
              .includes(value)
          );
        })
      : sentEmails;

  /*
   * Clear search.
   */
  const handleRefresh = () => {
    setSearch("");
    setSearchResults(null);
  };

  return (
    <div className="min-h-screen bg-white flex">

      {/* LEFT SIDEBAR */}
      <aside className="w-[210px] shrink-0 bg-white px-[16px] pt-[25px]">

        {/* Logo */}
        <div className="mb-[20px]">
          <div className="text-[25px] font-black tracking-[-2px] text-[#161616]">
            KB
          </div>
        </div>

        {/* User */}
        <div
          className="
            h-[43px]
            rounded-[8px]
            bg-[#f4f7f5]
            px-[9px]
            flex
            items-center
            gap-[8px]
            mb-[8px]
          "
        >
          <div className="w-[28px] h-[28px] rounded-full bg-[#d6c3b4] flex items-center justify-center overflow-hidden">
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
        <button
          onClick={onCompose}
          className="
            w-full
            h-[27px]
            rounded-full
            border
            border-[#00a83b]
            text-[#00a83b]
            text-[10px]
            font-medium
            hover:bg-[#effaf3]
            transition
          "
        >
          Compose
        </button>

        {/* CORE */}
        <div className="mt-[19px]">

          <p className="text-[8px] text-[#a3a6a4] mb-[5px]">
            CORE
          </p>

          {/* Scheduled */}
          <button
            onClick={() =>
              setActivePage("scheduled")
            }
            className={`
              w-full
              h-[28px]
              rounded-[7px]
              px-[10px]
              flex
              items-center
              text-left
              transition
              ${
                isScheduled
                  ? "bg-[#e2f5eb]"
                  : "bg-white hover:bg-[#f5f7f6]"
              }
            `}
          >
            <Clock3
              size={12}
              className="text-[#56645c] mr-[9px]"
            />

            <span className="text-[9px] text-[#303432]">
              Scheduled
            </span>

            <span className="ml-auto text-[8px] text-[#7f8883]">
              {scheduledEmails.length}
            </span>
          </button>

          {/* Sent */}
          <button
            onClick={() =>
              setActivePage("sent")
            }
            className={`
              w-full
              h-[28px]
              rounded-[7px]
              px-[10px]
              flex
              items-center
              text-left
              transition
              ${
                !isScheduled
                  ? "bg-[#e2f5eb]"
                  : "bg-white hover:bg-[#f5f7f6]"
              }
            `}
          >
            <Send
              size={12}
              className="text-[#56645c] mr-[9px]"
            />

            <span className="text-[9px] text-[#303432]">
              Sent
            </span>

            <span className="ml-auto text-[8px] text-[#7f8883]">
              {sentEmails.length}
            </span>
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 bg-white">

        {/* SEARCH */}
        <div className="h-[55px] px-[20px] flex items-center">

          <div
            className="
              w-[365px]
              h-[25px]
              rounded-full
              bg-[#f3f6f4]
              flex
              items-center
              px-[10px]
            "
          >
            <Search
              size={11}
              className="text-[#9ca29e] mr-[6px]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search"
              className="
                w-full
                bg-transparent
                outline-none
                text-[9px]
                text-[#333]
                placeholder:text-[#a7aaa8]
              "
            />

            {searchLoading && (
              <span className="text-[7px] text-[#999]">
                Searching...
              </span>
            )}
          </div>

          <button
            className="ml-[12px] text-[#9da39f]"
          >
            <SlidersHorizontal size={11} />
          </button>

          <button
            onClick={handleRefresh}
            className="ml-[13px] text-[#9da39f]"
          >
            <RotateCw size={11} />
          </button>

        </div>

        {/* EMAIL LIST */}
        <div className="px-[20px]">

          {/* SCHEDULED EMAILS */}
          {isScheduled &&
            displayedScheduledEmails.map(
              (email, index) => (
                <div
                  key={index}
                  onClick={() =>
                    onEmailClick(email)
                  }
                  className="
                    h-[43px]
                    border-b
                    border-[#eeeeee]
                    flex
                    items-center
                    hover:bg-[#fbfcfb]
                    cursor-pointer
                  "
                >

                  {/* Recipient */}
                  <div className="w-[110px] shrink-0">
                    <p className="text-[9px] font-medium text-[#202321]">
                      To: {email.to}
                    </p>
                  </div>

                  {/* Time */}
                  <div className="shrink-0">

                    <span
                      className="
                        inline-flex
                        items-center
                        h-[18px]
                        px-[7px]
                        rounded-full
                        bg-[#fff0df]
                        text-[#f28b29]
                        text-[7px]
                        whitespace-nowrap
                      "
                    >
                      <Clock3
                        size={8}
                        className="mr-[3px]"
                      />

                      {email.time}
                    </span>

                  </div>

                  {/* Subject */}
                  <div className="ml-[7px] min-w-0 flex-1">

                    <span className="text-[9px] font-medium text-[#292b2a]">
                      {email.subject}
                    </span>

                    <span className="text-[8px] text-[#9b9f9d] ml-[4px]">
                      - {email.preview}
                    </span>

                  </div>

                  {/* Star */}
                  <button
                    onClick={(e) =>
                      e.stopPropagation()
                    }
                    className="ml-[8px] mr-[1px] text-[#b9bdbb] hover:text-[#888]"
                  >
                    <Star size={11} />
                  </button>

                </div>
              )
            )}

          {/* SEARCH EMPTY STATE */}
          {isScheduled &&
            searchResults !== null &&
            !searchLoading &&
            displayedScheduledEmails.length ===
              0 && (
              <div className="py-[50px] text-center">
                <p className="text-[10px] text-[#999]">
                  No emails found
                </p>
              </div>
            )}

          {/* EMPTY SCHEDULED STATE */}
          {isScheduled &&
            searchResults === null &&
            scheduledEmails.length === 0 && (
              <div className="py-[50px] text-center">
                <p className="text-[10px] text-[#999]">
                  No scheduled emails
                </p>
              </div>
            )}

          {/* SENT EMAILS */}
          {!isScheduled &&
            displayedSentEmails.map(
              (email, index) => (
                <div
                  key={index}
                  onClick={() =>
                    onEmailClick(email)
                  }
                  className="
                    h-[43px]
                    border-b
                    border-[#eeeeee]
                    flex
                    items-center
                    hover:bg-[#fbfcfb]
                    cursor-pointer
                  "
                >

                  {/* Recipient */}
                  <div className="w-[110px] shrink-0">
                    <p className="text-[9px] font-medium text-[#202321]">
                      To: {email.to}
                    </p>
                  </div>

                  {/* Sent badge */}
                  <div className="shrink-0">

                    <span
                      className="
                        inline-flex
                        items-center
                        justify-center
                        h-[18px]
                        px-[9px]
                        rounded-full
                        bg-[#f0f1f1]
                        text-[#747876]
                        text-[7px]
                      "
                    >
                      Sent
                    </span>

                  </div>

                  {/* Subject */}
                  <div className="ml-[7px] min-w-0 flex-1">

                    <span className="text-[9px] font-medium text-[#292b2a]">
                      {email.subject}
                    </span>

                    <span className="text-[8px] text-[#9b9f9d] ml-[4px]">
                      - {email.preview}
                    </span>

                  </div>

                  {/* Star */}
                  <button
                    onClick={(e) =>
                      e.stopPropagation()
                    }
                    className="ml-[8px] mr-[1px] text-[#b9bdbb] hover:text-[#888]"
                  >
                    <Star size={11} />
                  </button>

                </div>
              )
            )}

          {/* EMPTY SENT STATE */}
          {!isScheduled &&
            displayedSentEmails.length ===
              0 && (
              <div className="py-[50px] text-center">
                <p className="text-[10px] text-[#999]">
                  No sent emails
                </p>
              </div>
            )}

        </div>
      </main>
    </div>
  );
}

export default Dashboard;