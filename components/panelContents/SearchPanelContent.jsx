"use client";

import React, {
  useDeferredValue,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useParams } from "next/navigation";
import CloseIcon from "@/public/icons/panel-controler-icons/close.svg";
import Forward from "@/public/icons/setting-tools-icons/forward.svg";
import Backward from "@/public/icons/setting-tools-icons/backward.svg";
import SearchIcon from "@/public/icons/tools-icons/search.svg";
import { BookData, SelectedPanel, PageContext } from "@/contexts/main";
import { getBookPages } from "@/actions/api";
import {
  buildArabicSearchRegex,
  convertEnglishToArabic,
  normalizeArabicText,
} from "@/utils/numberConverter";

const escapeHtml = (value) =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const stripHtml = (html) => {
  const raw = String(html || "");
  if (!raw) return "";
  if (typeof DOMParser === "undefined") {
    return raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
  const doc = new DOMParser().parseFromString(raw, "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
};

const highlightText = (text, query) => {
  const safeText = escapeHtml(text);
  const regex = buildArabicSearchRegex(query, "gi");
  if (!regex) return safeText;
  return safeText.replace(
    regex,
    '<mark style="background-color: #fef08a; color: #111827; padding: 1px 2px; border-radius: 3px;">$&</mark>'
  );
};

const buildSnippet = (text, query) => {
  const source = String(text || "");
  const normalizedQuery = normalizeArabicText(query);
  if (!normalizedQuery) return source.slice(0, 140);

  const regex = buildArabicSearchRegex(query, "i");
  const match = regex ? regex.exec(source) : null;
  if (!match) return source.slice(0, 140);

  const index = match.index;
  const start = Math.max(0, index - 45);
  const end = Math.min(source.length, index + match[0].length + 90);
  return `${start > 0 ? "… " : ""}${source.slice(start, end)}${end < source.length ? " …" : ""}`;
};

export default function SearchPanelContent() {
  const { panels, closePanel, setIsMobileSidebarOpen } =
    useContext(SelectedPanel);
  const {
    setCurrentPage,
    setSearchHighlight,
    fullBookContent,
    setFullBookContent,
  } = useContext(PageContext);
  const { bookData } = useContext(BookData);
  const params = useParams();

  const title = bookData?.title || "";
  const pagesCount = Number(bookData?.pages) || 0;
  const activeBookId = Number(bookData?.id) || Number(params?.id) || 0;
  const isSearchOpen = Boolean(
    panels.find((panel) => panel.id === "search")?.isOpened
  );

  const [searchQuery, setSearchQuery] = useState("");
  const deferredQuery = useDeferredValue(searchQuery);
  const [currentResultIndex, setCurrentResultIndex] = useState(0);
  const [isShowSearchResults, setIsShowSearchResults] = useState(true);
  const [visibleLimit, setVisibleLimit] = useState(80);
  const [contentLoading, setContentLoading] = useState(false);
  const [contentError, setContentError] = useState("");
  const [retryTick, setRetryTick] = useState(0);

  // Reset cached content when the active book changes.
  useEffect(() => {
    setFullBookContent([]);
    setSearchQuery("");
    setContentError("");
  }, [activeBookId, setFullBookContent]);

  // Highlight query in the rendered pages (only while search panel is open).
  useEffect(() => {
    if (isSearchOpen && searchQuery.trim()) {
      setSearchHighlight(searchQuery);
    } else {
      setSearchHighlight("");
    }
  }, [searchQuery, isSearchOpen, setSearchHighlight]);

  useEffect(() => {
    return () => setSearchHighlight("");
  }, [setSearchHighlight]);

  // Fetch the whole book text lazily, only when the search panel is opened.
  useEffect(() => {
    if (!isSearchOpen || !activeBookId || !pagesCount) return;
    if (fullBookContent.length > 0) return;

    let cancelled = false;

    const fetchBookContent = async () => {
      setContentLoading(true);
      setContentError("");
      try {
        const response = await getBookPages(activeBookId, 1, pagesCount);
        if (cancelled) return;
        const pages = Array.isArray(response?.data) ? response.data : [];
        const content = pages
          .map((page) => ({
            id: Number(page.page_number),
            page: Number(page.page_number),
            text: stripHtml(page.page_data),
          }))
          .filter((item) => Number.isFinite(item.id));

        setFullBookContent(content);
      } catch (error) {
        console.error("خطا در دریافت محتوای کتاب:", error);
        if (!cancelled) {
          setContentError("خطا در دریافت متن کتاب برای جستجو");
        }
      } finally {
        if (!cancelled) setContentLoading(false);
      }
    };

    fetchBookContent();

    return () => {
      cancelled = true;
    };
  }, [
    isSearchOpen,
    activeBookId,
    pagesCount,
    fullBookContent.length,
    setFullBookContent,
    retryTick,
  ]);

  const indexedContent = useMemo(
    () =>
      fullBookContent
        .filter((item) => item && item.text)
        .map((item) => ({ ...item, normalizedText: normalizeArabicText(item.text) })),
    [fullBookContent]
  );

  const searchResults = useMemo(() => {
    const normalizedQuery = normalizeArabicText(deferredQuery);
    if (!normalizedQuery || indexedContent.length === 0) return [];
    return indexedContent
      .filter((item) => item.normalizedText.includes(normalizedQuery))
      .map(({ id, page, text }) => ({ id, page, text }));
  }, [deferredQuery, indexedContent]);

  useEffect(() => {
    setCurrentResultIndex(0);
    setVisibleLimit(80);
  }, [deferredQuery]);

  useEffect(() => {
    if (searchResults.length === 0) {
      if (currentResultIndex !== 0) setCurrentResultIndex(0);
    } else if (currentResultIndex >= searchResults.length) {
      setCurrentResultIndex(0);
    }
  }, [searchResults, currentResultIndex]);

  const goToResult = (index) => {
    if (searchResults.length === 0) return;
    const nextIndex =
      ((index % searchResults.length) + searchResults.length) %
      searchResults.length;
    const result = searchResults[nextIndex];
    setCurrentResultIndex(nextIndex);
    if (result) {
      setCurrentPage(result.page);
      if (typeof window !== "undefined" && window.innerWidth < 768) {
        setIsMobileSidebarOpen(false);
      }
    }
  };

  const hasQuery = searchQuery.trim().length > 0;
  const visibleResults = searchResults.slice(0, visibleLimit);

  return (
    <div className="space-y-5.5">
      <div className="flex h-7 items-center justify-between pl-8 pr-6">
        <h3 className="pr-4.5 text-xl font-bold leading-8 text-gray-900 dark:text-white">
          البحث
        </h3>
        <button
          type="button"
          aria-label="بستن جستجو"
          className="cursor-pointer text-gray-600 dark:text-gray-300"
          onClick={() => closePanel("search")}
        >
          <CloseIcon />
        </button>
      </div>

      <div className="pl-7 pr-6">
        <div className="space-y-4 rounded-xxl bg-[#FAFAFA] p-4 dark:bg-gray-800">
          <div className="flex h-7 items-center text-gray-700 dark:text-gray-300">
            <span>البحث فی&nbsp;</span>
            <h2 className="truncate font-semibold">{title}</h2>
          </div>

          <div className="flex items-center rounded-xlg bg-white px-5 py-2.5 dark:bg-gray-700 max-md:flex-col md:max-w-84 md:flex-row md:divide-x-2 md:divide-secondary-gray">
            <div className="relative flex max-w-55 items-center gap-x-1.5 pl-4.5">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-w-36 bg-transparent text-right text-gray-900 outline-none placeholder-gray-400 dark:text-white dark:placeholder-gray-500"
                placeholder="جستجو در کتاب..."
                aria-label="جستجو در کتاب"
              />
              <SearchIcon className="left-5 max-md:hidden md:absolute" />
            </div>

            <div className="flex items-center gap-x-6 pr-5.5">
              <SearchIcon className="md:hidden" />

              <button
                type="button"
                aria-label="نتیجه قبلی"
                disabled={searchResults.length === 0}
                className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                onClick={() => goToResult(currentResultIndex + 1)}
              >
                <Backward className="-rotate-90 hover:text-blue-500" />
              </button>
              <button
                type="button"
                aria-label="نتیجه بعدی"
                disabled={searchResults.length === 0}
                className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                onClick={() => goToResult(currentResultIndex - 1)}
              >
                <Forward className="-rotate-90 hover:text-blue-500" />
              </button>
            </div>
          </div>

          {contentLoading && (
            <div className="text-sm text-gray-600 dark:text-gray-300">
              در حال آماده‌سازی متن کتاب برای جستجو...
            </div>
          )}

          {contentError && !contentLoading && (
            <div className="flex items-center justify-between gap-2 text-sm text-red-600">
              <span>{contentError}</span>
              <button
                type="button"
                className="rounded bg-blue-600 px-2 py-1 text-white"
                onClick={() => setRetryTick((tick) => tick + 1)}
              >
                تلاش مجدد
              </button>
            </div>
          )}

          {hasQuery && !contentLoading && !contentError && searchResults.length === 0 && (
            <div className="text-sm text-gray-600 dark:text-gray-300">
              نتیجه‌ای یافت نشد
            </div>
          )}

          {searchResults.length > 0 && (
            <div className="mt-4 space-y-2">
              <button
                type="button"
                className="w-full text-center text-md text-blue-400"
                onClick={() => setIsShowSearchResults((prev) => !prev)}
              >
                {isShowSearchResults ? "إخفاء النتائج" : "عرض النتائج"}
              </button>

              {isShowSearchResults && (
                <>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {convertEnglishToArabic(searchResults.length)} نتیجه یافت شد
                    {" - "}
                    نتیجه {convertEnglishToArabic(currentResultIndex + 1)}
                  </div>

                  <div className="flex max-h-[45vh] flex-col gap-y-2 overflow-y-auto scrollbar-thin">
                    {visibleResults.map((result, index) => (
                      <button
                        type="button"
                        key={result.id}
                        className={`rounded-lg p-3 text-right ${
                          index === currentResultIndex
                            ? "border border-blue-300 bg-blue-100 hover:bg-blue-200 dark:border-blue-700 dark:bg-blue-900"
                            : "bg-gray-50 hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600"
                        }`}
                        onClick={() => goToResult(index)}
                      >
                        <div className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                          صفحه {convertEnglishToArabic(result.page)}
                        </div>
                        <div
                          className="text-sm text-gray-800 dark:text-gray-200"
                          dangerouslySetInnerHTML={{
                            __html: highlightText(
                              buildSnippet(result.text, searchQuery),
                              searchQuery
                            ),
                          }}
                        />
                      </button>
                    ))}
                  </div>

                  {searchResults.length > visibleResults.length && (
                    <button
                      type="button"
                      className="w-full rounded-lg bg-gray-100 py-2 text-sm text-blue-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-blue-400 dark:hover:bg-gray-600"
                      onClick={() => setVisibleLimit((limit) => limit + 80)}
                    >
                      نمایش {convertEnglishToArabic(visibleResults.length)} نتیجه از{" "}
                      {convertEnglishToArabic(searchResults.length)} — نمایش موارد بیشتر
                    </button>
                  )}
                </> 
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
