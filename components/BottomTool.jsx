"use client";
import React, { useContext, useEffect, useState } from "react";
import { BookData, PageContext, SelectedPanel } from "@/contexts/main";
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

import { HiDotsVertical } from "react-icons/hi";
import Menubar from "@/public/icons/tools-icons/menubar.svg";
import SearchIcon from "@/public/icons/tools-icons/search.svg";
import SettingIcon from "@/public/icons/tools-icons/setting.svg";

export default function BottomTool() {
  const {
    currentPage,
    setCurrentPage,
    zoom,
    setZoom,
    setIsInputFocused,
  } = useContext(PageContext);
  const { bookData } = useContext(BookData);
  const totalPages = Number(bookData?.pages) || 1;
  const { togglePanel, setIsMobileSidebarOpen } = useContext(SelectedPanel);

  const [inputValue, setInputValue] = useState("");
  const [selectedItem, setSelectedItem] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setInputValue(convertEnglishToArabic(currentPage));
  }, [currentPage]);

  const commitPageInput = () => {
    const englishValue = convertArabicToEnglish(inputValue).trim();
    const page = parseInt(englishValue, 10);

    if (!Number.isNaN(page) && page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setInputValue(convertEnglishToArabic(page));
    } else {
      setInputValue(convertEnglishToArabic(currentPage));
    }
    setIsInputFocused(false);
  };

  const openMobilePanel = (which) => {
    setSelectedItem(which);
    setIsMenuOpen(false);
    togglePanel(which === "menu" ? "menubar" : which);
    setIsMobileSidebarOpen(true);
  };

  const goToPreviousPage = () =>
    setCurrentPage((p) => (p > 1 ? p - 1 : p));
  const goToNextPage = () =>
    setCurrentPage((p) => (p < totalPages ? p + 1 : p));

  return (
    <div
      className="fixed bottom-0 left-1/2 z-50 flex h-16.25 w-[calc(100vw-10px)] -translate-x-1/2 items-center justify-center rounded-t-xxl bg-white dark:bg-gray-800 md:hidden"
      style={{
        bottom: "calc(env(safe-area-inset-bottom, 0px) + 8px)",
        boxShadow: "0 -6px 20px rgba(0,0,0,0.08)",
      }}
    >
      {/* popup icons container (positioned above the bar) */}
      <div
        className={`absolute bottom-full left-2.5 mb-3 flex flex-col items-center gap-y-3 transition-all duration-300 ease-in-out ${
          isMenuOpen
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <button
          type="button"
          aria-label="تنظیمات"
          className={`flex size-11.25 items-center justify-center rounded-xl bg-light-blue text-dark shadow-md dark:bg-blue-600/70 dark:text-white ${
            selectedItem === "setting"
              ? "border-2 border-dark-stroke dark:border-gray-100"
              : ""
          }`}
          onClick={() => openMobilePanel("setting")}
        >
          <SettingIcon className="min-h-5 min-w-5 text-black dark:text-white" />
        </button>

        <button
          type="button"
          aria-label="جستجو"
          className={`flex size-11.25 items-center justify-center rounded-xl bg-light-blue text-dark shadow-md dark:bg-blue-600/70 dark:text-white ${
            selectedItem === "search"
              ? "border-2 border-dark-stroke dark:border-gray-100"
              : ""
          }`}
          onClick={() => openMobilePanel("search")}
        >
          <SearchIcon className="min-h-5 min-w-5 text-black dark:text-white" />
        </button>

        <button
          type="button"
          aria-label="فهرست کتاب"
          className={`flex size-11.25 items-center justify-center rounded-xl bg-light-blue text-dark shadow-md dark:bg-blue-600/70 dark:text-white ${
            selectedItem === "menu"
              ? "border-2 border-dark-stroke dark:border-gray-100"
              : ""
          }`}
          onClick={() => openMobilePanel("menu")}
        >
          <Menubar className="min-h-5 min-w-5 text-black dark:text-white" />
        </button>
      </div>

      {/* Controls */}
      <div className="flex items-center divide-x-2 divide-secondary-gray">
        <div className="flex items-center divide-x-2 divide-secondary-gray pl-6">
          <div className="flex items-center gap-x-4.5 pl-1.5">
            <button
              type="button"
              aria-label="صفحه بعد"
              className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
              disabled={currentPage >= totalPages}
              onClick={goToNextPage}
            >
              <Forward className="text-black dark:text-white" />
            </button>
            <span className="text-xl font-irancell font-semibold text-black dark:text-white">
              {convertEnglishToArabic(totalPages)}
            </span>
          </div>

          <div className="flex items-center gap-x-3 pr-1.5">
            <input
              type="text"
              inputMode="numeric"
              aria-label="شماره صفحه"
              className="h-7.5 w-11 rounded-lg bg-transparent text-center text-black inset-shadow-input dark:text-white"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  e.currentTarget.blur();
                }
              }}
              onFocus={() => setIsInputFocused(true)}
              onBlur={commitPageInput}
            />
            <button
              type="button"
              aria-label="صفحه قبل"
              className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
              disabled={currentPage <= 1}
              onClick={goToPreviousPage}
            >
              <Backward className="text-black dark:text-white" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-x-3 pr-6">
          <button
            type="button"
            aria-label="افزایش بزرگنمایی"
            className="cursor-pointer"
            onClick={() => setZoom((z) => stepZoom(z, 1))}
          >
            <Plus className="text-black dark:text-white" />
          </button>

          <ZoomInput className="h-7.5 w-13.5 rounded-lg bg-transparent text-center font-bold text-black inset-shadow-input dark:text-white" />

          <button
            type="button"
            aria-label="کاهش بزرگنمایی"
            className="cursor-pointer"
            onClick={() => setZoom((z) => stepZoom(z, -1))}
          >
            <Minus className="text-black dark:text-white" />
          </button>
        </div>
      </div>

      <button
        type="button"
        aria-label="ابزارها"
        aria-expanded={isMenuOpen}
        className={`absolute left-2.5 flex min-h-11.5 min-w-11.5 cursor-pointer items-center justify-center rounded-xl dark:bg-blue-600/70 ${
          isMenuOpen || selectedItem === "bar" ? "bg-light-blue" : ""
        }`}
        onClick={() => setIsMenuOpen((prev) => !prev)}
      >
        <HiDotsVertical className="min-h-5 min-w-1.5 text-black dark:text-white" />
      </button>
    </div>
  );
}
