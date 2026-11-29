export function TopPosterBanner() {
  return (
    <section
      id="top"
      aria-label="UChat — Your World. Your Connections."
      className="relative w-full overflow-x-clip poster-bg text-white selection:bg-[#FFE01B] selection:text-blue-950"
    >
      {/* Translucent Background Curved Swooshes & Waves */}
      <svg
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover"
        viewBox="0 0 1440 1024"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="waveGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#66C2FF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="waveGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8AD4FF" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#0B7DFF" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path
          d="M-120,680 C280,530 620,760 1060,610 C1280,535 1420,560 1560,620 L1560,1040 L-120,1040 Z"
          fill="url(#waveGrad1)"
        />
        <path
          d="M-120,770 C340,620 760,840 1200,680 C1360,625 1460,650 1560,690 L1560,1040 L-120,1040 Z"
          fill="url(#waveGrad2)"
        />
        <circle cx="1180" cy="180" r="320" fill="#4DB5FF" opacity="0.14" />
      </svg>

      {/* Full-Bleed Flex Column Wrapper */}
      <div className="relative z-10 flex w-full flex-col items-center justify-between">
        {/* Upper Content Container: Top Bar + Centered Hero Copy */}
        <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-col px-4 pt-5 sm:px-8 sm:pt-7 lg:pt-9">
          {/* 1. Poster Top Bar */}
          <div className="mx-auto flex w-full max-w-[540px] items-center justify-between gap-3 md:max-w-4xl lg:max-w-5xl">
            {/* Left: White Squircle Container + Custom U Logo + Bold Wordmark + Radiating Rays */}
            <a
              href="#top"
              className="group inline-flex items-center gap-2.5 sm:gap-3.5 focus:outline-none"
            >
              <span className="inline-flex shrink-0 items-center justify-center rounded-2xl border-2 border-white bg-white p-1.5 shadow-[0_8px_18px_rgba(0,38,108,0.26)] transition-transform duration-300 group-hover:scale-105 sm:p-2">
                <img
                  src="https://imgh.in/host/5be63h"
                  alt="UChat logo"
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 object-contain sm:h-11 sm:w-11"
                />
              </span>

              <div className="relative inline-flex items-center">
                <span className="font-display text-[2rem] font-extrabold leading-none tracking-tight text-white drop-shadow-[0_3px_8px_rgba(0,48,125,0.24)] sm:text-[2.65rem] lg:text-[2.85rem]">
                  UChat
                </span>
                <svg
                  width="28"
                  height="28"
                  className="-ml-0.5 -mt-5 h-5 w-5 shrink-0 animate-pulse-spark text-white sm:-mt-6 sm:h-7 sm:w-7"
                  viewBox="0 0 36 36"
                  fill="none"
                  aria-hidden="true"
                >
                  <line
                    x1="6"
                    y1="14"
                    x2="15"
                    y2="5"
                    stroke="#FFFFFF"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                  />
                  <line
                    x1="11"
                    y1="21"
                    x2="24"
                    y2="15"
                    stroke="#FFFFFF"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                  />
                  <line
                    x1="12"
                    y1="28"
                    x2="23"
                    y2="28"
                    stroke="#FFFFFF"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </a>

            {/* Right: 'MADE IN INDIA' White Sticker Container */}
            <div
              className="sticker-shadow select-none transition-transform duration-300 hover:scale-105"
              aria-label="Made in India"
            >
              <div className="flex flex-col items-center justify-center rounded-2xl border-[3px] border-white bg-gradient-to-b from-white to-[#F4F8FF] px-3 py-1.5 ring-1 ring-blue-100/80 sm:px-4 sm:py-2">
                <span className="text-[0.65rem] font-extrabold leading-none tracking-[0.14em] text-[#000080] sm:text-[0.8rem]">
                  MADE IN
                </span>
                <div className="my-1 flex h-[2.5px] w-full overflow-hidden rounded-full">
                  <span className="flex-1 bg-[#FF9933]" />
                  <span className="flex-1 bg-[#E2E8F0]" />
                  <span className="flex-1 bg-[#138808]" />
                </div>
                <span className="font-display text-[1.18rem] font-extrabold leading-[0.95] tracking-wider sm:text-[1.48rem]">
                  <span className="text-[#FF8400]">IN</span>
                  <span className="text-[#000080]">D</span>
                  <span className="text-[#138808]">IA</span>
                </span>
              </div>
            </div>
          </div>

          {/* 2. Poster Display Headline, Pill Subtitle & Body Copy */}
          <div className="mx-auto mt-5 flex w-full max-w-[540px] flex-col items-center text-center sm:mt-7 md:max-w-[740px] lg:mt-8">
            <h1 className="flex flex-col items-center font-display font-extrabold uppercase leading-[1.02] tracking-tight">
              <span className="block text-[2.15rem] text-white text-3d-white sm:text-[3.15rem] md:text-[3.6rem] lg:text-[4rem]">
                YOUR WORLD.
              </span>
              <span className="mt-1 inline-flex items-start justify-center gap-1 sm:gap-1.5">
                {/* Left Yellow Cartoon Accent Sparks */}
                <svg
                  width="32"
                  height="32"
                  className="-mt-1.5 h-5 w-5 shrink-0 animate-pulse-spark sm:-mt-2.5 sm:h-8 sm:w-8"
                  viewBox="0 0 36 36"
                  fill="none"
                  aria-hidden="true"
                >
                  <line
                    x1="25"
                    y1="16"
                    x2="13"
                    y2="5"
                    stroke="#FFE01B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="23"
                    y1="25"
                    x2="7"
                    y2="21"
                    stroke="#FFE01B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>

                <span className="whitespace-nowrap text-[1.58rem] text-[#FFE01B] text-3d-yellow min-[390px]:text-[1.85rem] sm:text-[2.75rem] md:text-[3.2rem] lg:text-[3.55rem]">
                  YOUR CONNECTIONS.
                </span>

                {/* Right Yellow Cartoon Accent Sparks */}
                <svg
                  width="32"
                  height="32"
                  className="-mt-1 h-5 w-5 shrink-0 animate-pulse-spark sm:-mt-2 sm:h-8 sm:w-8"
                  viewBox="0 0 36 36"
                  fill="none"
                  aria-hidden="true"
                >
                  <line
                    x1="10"
                    y1="16"
                    x2="22"
                    y2="5"
                    stroke="#FFE01B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="12"
                    y1="25"
                    x2="28"
                    y2="21"
                    stroke="#FFE01B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            {/* Translucent Sky-Blue Pill Badge */}
            <div className="mt-3 inline-flex items-center justify-center rounded-full border border-sky-200/45 bg-white/15 px-5 py-1.5 shadow-[0_4px_14px_rgba(0,55,140,0.16)] backdrop-blur-sm sm:mt-4 sm:px-7 sm:py-2">
              <p className="text-[0.9rem] font-bold tracking-tight text-white sm:text-[1.1rem] lg:text-[1.16rem]">
                One simple space to stay connected.
              </p>
            </div>

            {/* Clean Centered White Body Paragraph */}
            <p className="mt-3.5 max-w-[350px] text-[0.9rem] font-semibold leading-[1.5] text-white/95 drop-shadow-[0_1px_4px_rgba(0,45,120,0.2)] sm:mt-4 sm:max-w-[540px] sm:text-[1.04rem] lg:max-w-[600px] lg:text-[1.08rem]">
              Good conversations bring people closer. UChat makes it easier to
              connect, share moments, and stay in touch. Start a conversation
              without exposing your mobile number and email ID.
            </p>
          </div>
        </div>

        {/* 3. Full-Width Unclipped Mascot Illustration Anchored Flush to Bottom */}
        <div
          aria-label="UChat Mascot Character"
          className="relative z-10 mt-5 flex w-full select-none items-end justify-center px-2 pt-2 sm:mt-7 sm:px-4 lg:mt-8"
        >
          {/* Subtle Soft Clouds Peeking at Bottom Corners */}
          <svg
            className="pointer-events-none absolute -left-8 bottom-0 z-0 h-auto w-36 opacity-85 sm:-left-10 sm:w-56 lg:w-72"
            viewBox="0 0 240 120"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="35" cy="95" r="42" fill="#EBF6FF" />
            <circle cx="88" cy="105" r="36" fill="#F4FAFF" />
            <circle cx="135" cy="115" r="28" fill="#FFFFFF" />
          </svg>
          <svg
            className="pointer-events-none absolute -right-8 bottom-0 z-0 h-auto w-36 opacity-85 sm:-right-10 sm:w-56 lg:w-72"
            viewBox="0 0 240 120"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="205" cy="95" r="42" fill="#EBF6FF" />
            <circle cx="152" cy="105" r="36" fill="#F4FAFF" />
            <circle cx="105" cy="115" r="28" fill="#FFFFFF" />
          </svg>

          {/* Unclipped Character Image Anchored Flush to Bottom */}
          <img
            src="https://imgh.in/host/15ttg1"
            alt="UChat mascot character"
            referrerPolicy="no-referrer"
            className="mascot-shadow relative z-10 block h-auto w-full max-w-[420px] object-contain object-bottom sm:max-w-[560px] md:max-w-[640px] lg:max-w-[700px]"
          />
        </div>
      </div>
    </section>
  );
}
