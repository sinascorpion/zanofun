import React from "react";

export function ZanoFunLogo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-label="ZanoFun Logo"
      >
        <defs>
          <linearGradient id="zanoFunLogoGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="#0B0F19" />
        <rect x="2" y="2" width="60" height="60" rx="14" stroke="url(#zanoFunLogoGrad)" strokeOpacity="0.4" strokeWidth="1.5" />
        <path d="M18 20H46L22 44H46" stroke="url(#zanoFunLogoGrad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M46 14L48 18L52 20L48 22L46 26L44 22L40 20L44 18Z" fill="#EC4899" />
      </svg>
      <div className="flex items-baseline gap-1.5">
        <span className="text-xl font-bold tracking-tight text-white">
          Zano<span className="bg-gradient-to-r from-sky-400 via-indigo-400 to-pink-400 bg-clip-text text-transparent">Fun</span>
        </span>
        <span className="rounded-full border border-pink-500/30 bg-pink-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-pink-300">
          Launchpad
        </span>
      </div>
    </div>
  );
}
