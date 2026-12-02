import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { CORE_CONCEPT_INTRO, HERO_IMAGE_PATH } from '../data/exhibitionData';

interface HeroSectionProps {
  totalExhibits: number;
  videoCount: number;
  whiteboardCount: number;
  totalInteractions: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  totalExhibits,
  videoCount,
  whiteboardCount,
  totalInteractions,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="intro" className="border-b border-stone-200 bg-[#F8F6F1]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Core Concept Introduction + 讀思樂 Logo */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              {/* 讀思樂 Book Emblem */}
              <div className="mb-4 w-52 overflow-hidden sm:w-64">
                <div className="aspect-[1080/780] w-full overflow-hidden">
                  <img
                    src="/assets/aistudio/____c8d6cf4a.png"
                    alt="Moxa 讀思樂 Read - Think - Enjoy Program 標誌"
                    referrerPolicy="no-referrer"
                    className="w-full max-w-none -translate-y-[10%]"
                  />
                </div>
              </div>

              <p className="text-xs font-medium tracking-[0.14em] text-[#0F5E59]">
                {CORE_CONCEPT_INTRO.kicker}
              </p>

              <h1
                className="mt-3 font-serif text-3xl font-bold leading-tight tracking-tight text-[#1C1917] sm:text-4xl lg:text-[2.75rem]"
                style={{ textWrap: 'balance' }}
              >
                {CORE_CONCEPT_INTRO.headline}
              </h1>

              <div className="mt-6 h-px w-full bg-stone-300/80" />

              <div className="mt-6 max-w-2xl space-y-4 text-[15px] leading-[1.85] text-[#44403C] sm:text-base">
                <p className="first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-4xl first-letter:font-bold first-letter:leading-none first-letter:text-[#0F5E59]">
                  {CORE_CONCEPT_INTRO.leadParagraph}
                </p>
                <p>{CORE_CONCEPT_INTRO.subParagraph}</p>
              </div>
            </div>
          </div>

          {/* Focal Exhibition Visual: Flat Group Reading Illustration */}
          <div className="flex flex-col lg:col-span-5">
            <figure className="flex h-full flex-col">
              <div className="relative min-h-[260px] flex-1 overflow-hidden rounded-xl border border-stone-200 bg-[#EFECE6]">
                {!imgError ? (
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="一群同事圍坐共讀與交流討論的扁平化插圖"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover lg:absolute lg:inset-0"
                  />
                ) : (
                  <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-[#EFECE6] to-[#E5E0D6] p-8 text-center">
                    <BookOpen className="h-10 w-10 text-[#0F5E59]" />
                    <p className="mt-3 font-serif text-lg font-medium text-[#1C1917]">
                      Moxa 讀思樂 · 閱讀提案計畫
                    </p>
                    <p className="mt-1 text-xs text-[#57534E]">
                      閱讀 × 思辨 × 行動提案
                    </p>
                  </div>
                )}
              </div>
              <figcaption className="mt-2.5 font-serif text-xs italic text-[#78716C]">
                Fig. 01 — Moxa 讀思樂「閱讀提案計畫」共讀與思考連結
              </figcaption>
            </figure>
          </div>
        </div>
      </div>

      {/* Exhibition Overview Strip (Full-Width 4-Column below Hero Split) */}
      <div className="border-t border-stone-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-stone-200 sm:grid-cols-4 sm:divide-y-0 px-0 sm:px-6 lg:px-8">
          <div className="px-4 py-4 sm:px-6 sm:py-5">
            <p className="text-xs text-[#78716C]">精選展覽提案</p>
            <p className="mt-1 font-serif text-2xl font-bold text-[#1C1917] tabular-nums">
              {String(totalExhibits).padStart(2, '0')} 組
            </p>
          </div>
          <div className="px-4 py-4 sm:px-6 sm:py-5">
            <p className="text-xs text-[#78716C]">自拍影片成果</p>
            <p className="mt-1 font-serif text-2xl font-bold text-[#1C1917] tabular-nums">
              {String(videoCount).padStart(2, '0')} 件
            </p>
          </div>
          <div className="px-4 py-4 sm:px-6 sm:py-5">
            <p className="text-xs text-[#78716C]">數位電子白板</p>
            <p className="mt-1 font-serif text-2xl font-bold text-[#1C1917] tabular-nums">
              {String(whiteboardCount).padStart(2, '0')} 件
            </p>
          </div>
          <div className="px-4 py-4 sm:px-6 sm:py-5">
            <p className="text-xs text-[#78716C]">累積共鳴肯定</p>
            <p className="mt-1 font-serif text-2xl font-bold text-[#0F5E59] tabular-nums">
              {totalInteractions} 次
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
