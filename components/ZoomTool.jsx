"use client";
import React, { useContext, useEffect, useState } from "react";
import { PageContext, BookData } from "@/contexts/main";
import {
  convertArabicToEnglish,
  convertEnglishToArabic,
  stepZoom,
} from "@/utils/numberConverter";
import ZoomInput from "@/components/ZoomInput";

import Forward from "@/public/icons/setting-tools-icons/forward.svg";
import Backward from "@/public/icons/setting-tools-icons/backward.svg";
import Plus from "@/public/icons/setting-tools-icons/plus.svg";
import Minus from "@/public/icons/setting-tools-icons/minus.svg";

export default function ZoomTool() {
  const {
    currentPage,
    setCurrentPage,
    zoom,
    setZoom,
    setIsInputFocused,
  } = useContext(PageContext);
  const { bookData } = useContext(BookData);
  const totalPages = Number(bookData?.pages) || 1;

  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    setInputValue(convertEnglishToArabic(currentPage));
  }, [currentPage]);

  // Navigate through the single navigation entry-point provided by PageWrapper.
  // It handles range loading, scrolling and keeping the URL in sync.
  const manualGoTo = async (page) => {
    const target = Math.max(1, Math.min(totalPages, Number(page) || 1));

    if (window.pdfNavigator && typeof window.pdfNavigator.goTo === "function") {
      try {
        await window.pdfNavigator.goTo(target);
        return;
      } catch (error) {
        console.warn("pdfNavigator.goTo failed, falling back", error);
      }
    }

    setCurrentPage(target);
    const id = bookData?.id;
    if (id) window.history.replaceState(null, "", `/book/${id}?page=${target}`);
  };

  const handleInputCommit = () => {
    const english = convertArabicToEnglish(inputValue).trim();
    const page = parseInt(english, 10);

    if (!Number.isNaN(page) && page >= 1 && page <= totalPages) {
      manualGoTo(page);
      setInputValue(convertEnglishToArabic(page));
    } else {
      setInputValue(convertEnglishToArabic(currentPage));
    }
    setIsInputFocused(false);
  };

  return (
    <div className="flex flex-1 items-center divide-x-2 divide-secondary-gray text-black dark:text-white max-md:hidden">
      <div className="flex items-center divide-x-2 divide-secondary-gray pl-6">
        <div className="flex items-center gap-x-4.5 pl-1.5">
          <button
            type="button"
            aria-label="صفحه بعد"
            className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
            disabled={currentPage >= totalPages}
            onClick={() => manualGoTo(Math.min(currentPage + 1, totalPages))}
          >
            <Forward />
          </button>
          <span className="text-xl font-irancell font-semibold">
            {convertEnglishToArabic(totalPages)}
          </span>
        </div>

        <div className="flex items-center gap-x-3 pr-1.5">
          <input
            type="text"
            inputMode="numeric"
            aria-label="شماره صفحه"
            className="h-7.5 w-11 rounded-lg text-center text-black inset-shadow-input dark:text-white"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.currentTarget.blur();
              }
            }}
            onBlur={handleInputCommit}
            onFocus={() => setIsInputFocused(true)}
          />
          <button
            type="button"
            aria-label="صفحه قبل"
            className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
            disabled={currentPage <= 1}
            onClick={() => manualGoTo(Math.max(currentPage - 1, 1))}
          >
            <Backward />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-x-3 pr-6">
        <button
          type="button"
          aria-label="افزایش بزرگنمایی"
          className="cursor-pointer"
          onClick={() => setZoom((prev) => stepZoom(prev, 1))}
        >
          <Plus />
        </button>

        <ZoomInput className="h-7.5 w-13.5 rounded-lg text-center font-bold text-black inset-shadow-input dark:text-white" />

        <button
          type="button"
          aria-label="کاهش بزرگنمایی"
          className="cursor-pointer"
          onClick={() => setZoom((prev) => stepZoom(prev, -1))}
        >
          <Minus />
        </button>
      </div>
    </div>
  );
}
