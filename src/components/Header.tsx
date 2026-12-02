import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-40 border-b border-[#0B4A46] bg-[#0F5E59] text-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <a
          href="#intro"
          className="flex items-center gap-3.5 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <img
            src="/assets/aistudio/White_Moxa_logo_e246f6d5.png"
            alt="Moxa"
            referrerPolicy="no-referrer"
            className="h-4 w-auto object-contain sm:h-5"
          />
          <span className="h-4 w-px bg-white/30" aria-hidden="true" />
          <span className="font-serif text-base font-bold tracking-wide text-white whitespace-nowrap">
            讀思樂
          </span>
        </a>

        <p className="hidden sm:block text-xs tracking-wider text-white/85 whitespace-nowrap">
          閱讀提案計畫成果展
        </p>
      </div>
    </header>
  );
};
