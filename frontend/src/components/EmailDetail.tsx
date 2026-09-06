import {
  ArrowLeft,
  MoreHorizontal,
  Reply,
  Forward,
} from "lucide-react";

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
          <div
            className="
              w-[28px]
              h-[28px]
              rounded-full
              bg-[#d6c3b4]
              flex
              items-center
              justify-center
            "
          >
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
        </div>

        {/* Compose */}
        <button
          className="
            w-full
            h-[27px]
            rounded-full
            border
            border-[#00a83b]
            text-[#00a83b]
            text-[10px]
            font-medium
          "
        >
          Compose
        </button>

      </aside>

      {/* ================= MAIN ================= */}

      <main className="flex-1 bg-white">

        {/* TOP BAR */}

        <div
          className="
            h-[58px]
            border-b
            border-[#eeeeee]
            px-[20px]
            flex
            items-center
          "
        >

          <button
            onClick={onBack}
            className="
              w-[27px]
              h-[27px]
              rounded-full
              flex
              items-center
              justify-center
              hover:bg-[#f4f6f5]
              mr-[10px]
            "
          >
            <ArrowLeft size={15} />
          </button>

          {/* DYNAMIC SUBJECT */}
          <h1 className="text-[12px] font-medium text-[#252525] truncate">
            {email.subject}
          </h1>

          <div className="ml-auto flex items-center gap-[14px]">

            <button className="text-[#888]">
              <Reply size={14} />
            </button>

            <button className="text-[#888]">
              <Forward size={14} />
            </button>

            <button className="text-[#888]">
              <MoreHorizontal size={15} />
            </button>

          </div>

        </div>

        {/* EMAIL */}

        <div className="max-w-[760px] px-[35px] pt-[25px]">

          {/* SENDER */}

          <div className="flex items-start">

            <div
              className="
                w-[32px]
                h-[32px]
                rounded-full
                bg-[#05b84b]
                flex
                items-center
                justify-center
                shrink-0
              "
            >
              <span className="text-[10px] font-medium text-white">
                M
              </span>
            </div>

            <div className="ml-[10px]">

              <div className="flex items-center gap-[5px]">

                <span className="text-[11px] font-medium text-[#222]">
                  Konada Brahmi
                </span>

                <span className="text-[8px] text-[#929694]">
                  &lt;Konada.brahmi@domain.io&gt;
                </span>

              </div>

              <div className="flex items-center gap-[4px] mt-[2px]">

                <span className="text-[8px] text-[#777]">
                  to {email.to}
                </span>

                <span className="text-[8px] text-[#aaa]">
                  ˅
                </span>

              </div>

            </div>

            {/* DYNAMIC TIME */}
            <span className="ml-auto text-[8px] text-[#999]">
              {email.time}
            </span>

          </div>

          {/* BODY */}

          <div className="ml-[42px] mt-[25px] text-[10px] text-[#333] leading-[1.8]">

            {email.body ? (
              <div className="whitespace-pre-wrap">
                {email.body}
              </div>
            ) : (
              <>
                <p className="mb-[18px]">
                  Hi {email.to},
                </p>

                <p className="mb-[18px]">
                  {email.preview}
                </p>
              </>
            )}

            {/* Bottom actions */}

            <div className="flex items-center gap-[12px] mt-[25px]">

              <button
                className="
                  h-[28px]
                  px-[12px]
                  rounded-[6px]
                  border
                  border-[#e1e3e2]
                  flex
                  items-center
                  gap-[5px]
                  text-[8px]
                  text-[#666]
                "
              >
                <Reply size={11} />
                Reply
              </button>

              <button
                className="
                  h-[28px]
                  px-[12px]
                  rounded-[6px]
                  border
                  border-[#e1e3e2]
                  flex
                  items-center
                  gap-[5px]
                  text-[8px]
                  text-[#666]
                "
              >
                <Forward size={11} />
                Forward
              </button>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
}

export default EmailDetail;